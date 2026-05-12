/**
 * 数据分析仪表板 —— 数据层
 *
 * 职责：
 *  1. 与 Supabase button_click_events 表对接（已配置则真实查询，否则使用 mock）
 *  2. 提供时间范围 / 页面筛选条件下的事件拉取
 *  3. 提供 KPI / 趋势 / TopN / 分组 的聚合函数
 *  4. 暴露 Realtime 订阅（INSERT 事件 → 触发回调）
 */

import { HAS_SUPABASE, supabase } from './supabase'

// =====================================================================
// 类型
// =====================================================================

export interface ClickEvent {
  id: string
  button_name: string
  button_type: string | null
  button_text: string | null
  target_url: string | null
  page_path: string | null
  page_url: string
  referrer_source: string | null
  device_type: string | null
  browser: string | null
  session_id: string | null
  visitor_id: string | null
  clicked_at: string // ISO
}

export interface DashboardFilters {
  /** 起始日（含），yyyy-mm-dd；默认 7 天前 */
  startDate: string
  /** 结束日（含），yyyy-mm-dd；默认今天 */
  endDate: string
  /** 页面来源：'all' / 'home' / 'ops' / 'pc' / 其他 page_path */
  pageScope: 'all' | 'home' | 'ops' | 'pc'
}

export interface KPISummary {
  totalClicks: number
  todayClicks: number
  uniqueVisitors: number
  /** 来自 /ops 页面（运营人员）的点击数 */
  opsClicks: number
  /** 联系方式相关点击（contact / social / form 等） */
  contactClicks: number
}

export interface NamedCount {
  key: string
  label: string
  count: number
}

export interface DailyPoint {
  day: string // yyyy-mm-dd
  count: number
}

// =====================================================================
// 工具：日期处理
// =====================================================================

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

export function toYmd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toYmd(d)
}

export function todayYmd(): string {
  return toYmd(new Date())
}

/** yyyy-mm-dd → ISO 边界（开始时间为 00:00:00，结束时间为 23:59:59.999） */
export function dayRangeIso(startYmd: string, endYmd: string): {
  startIso: string
  endIso: string
} {
  const start = new Date(`${startYmd}T00:00:00`)
  const end = new Date(`${endYmd}T23:59:59.999`)
  return { startIso: start.toISOString(), endIso: end.toISOString() }
}

/** 按指定 yyyy-mm-dd 范围生成日序列 */
export function enumerateDays(startYmd: string, endYmd: string): string[] {
  const out: string[] = []
  const s = new Date(`${startYmd}T00:00:00`)
  const e = new Date(`${endYmd}T00:00:00`)
  for (
    let d = new Date(s);
    d.getTime() <= e.getTime();
    d.setDate(d.getDate() + 1)
  ) {
    out.push(toYmd(d))
  }
  return out
}

// =====================================================================
// 拉取
// =====================================================================

/** page_name 前缀 → page_path 映射，便于无 page_path 数据时回填 */
function inferPagePath(buttonName: string): string {
  if (buttonName.startsWith('ops_')) return '/ops'
  if (buttonName.startsWith('pc_')) return '/site'
  if (buttonName.startsWith('home_')) return '/'
  return '/'
}

/** 应用 page_scope 筛选 */
function matchesPageScope(ev: ClickEvent, scope: DashboardFilters['pageScope']): boolean {
  if (scope === 'all') return true
  const path = ev.page_path || inferPagePath(ev.button_name)
  if (scope === 'home') return path === '/'
  if (scope === 'ops') return path === '/ops'
  if (scope === 'pc') return path === '/site' || path === '/pc' || path.startsWith('/site')
  return true
}

/**
 * 拉取事件（按筛选范围）。
 * - 已配置 Supabase → 真实查询
 * - 未配置        → 使用 mock 数据
 */
export async function fetchClickEvents(
  filters: DashboardFilters,
): Promise<ClickEvent[]> {
  const { startIso, endIso } = dayRangeIso(filters.startDate, filters.endDate)

  if (HAS_SUPABASE && supabase) {
    const { data, error } = await supabase
      .from('button_click_events')
      .select(
        'id, button_name, button_type, button_text, target_url, page_path, page_url, referrer_source, device_type, browser, session_id, visitor_id, clicked_at',
      )
      .gte('clicked_at', startIso)
      .lte('clicked_at', endIso)
      .order('clicked_at', { ascending: false })
      .limit(5000)
    if (error) {
      console.error('[dashboard] fetch error', error)
      return []
    }
    const events = (data ?? []) as ClickEvent[]
    return events.filter((e) => matchesPageScope(e, filters.pageScope))
  }

  // ---- mock fallback ----
  return generateMockEvents(filters)
}

// =====================================================================
// 聚合
// =====================================================================

const CONTACT_TYPES = new Set(['contact', 'social', 'form', 'phone', 'wechat'])

function isContactClick(ev: ClickEvent): boolean {
  if (ev.button_type && CONTACT_TYPES.has(ev.button_type.toLowerCase())) return true
  const name = ev.button_name?.toLowerCase() ?? ''
  return /contact|phone|wechat|qr|email/.test(name)
}

export function summarizeKPIs(events: ClickEvent[]): KPISummary {
  const today = todayYmd()
  let todayClicks = 0
  let opsClicks = 0
  let contactClicks = 0
  const visitors = new Set<string>()

  for (const ev of events) {
    if (ev.visitor_id) visitors.add(ev.visitor_id)
    if (ev.clicked_at && ev.clicked_at.slice(0, 10) === today) todayClicks++
    const path = ev.page_path || inferPagePath(ev.button_name)
    if (path === '/ops') opsClicks++
    if (isContactClick(ev)) contactClicks++
  }

  return {
    totalClicks: events.length,
    todayClicks,
    uniqueVisitors: visitors.size,
    opsClicks,
    contactClicks,
  }
}

/** 按天聚合，缺失日期补 0 */
export function aggregateDaily(
  events: ClickEvent[],
  startYmd: string,
  endYmd: string,
): DailyPoint[] {
  const counts = new Map<string, number>()
  for (const ev of events) {
    const day = ev.clicked_at?.slice(0, 10)
    if (!day) continue
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return enumerateDays(startYmd, endYmd).map((day) => ({
    day,
    count: counts.get(day) ?? 0,
  }))
}

/** 按字段分组计数（topN 默认 8，其余合并为 "其他"） */
export function groupByField(
  events: ClickEvent[],
  picker: (e: ClickEvent) => string | null | undefined,
  options: { topN?: number; mergeOthers?: boolean } = {},
): NamedCount[] {
  const { topN = 8, mergeOthers = true } = options
  const counts = new Map<string, number>()
  for (const ev of events) {
    const raw = picker(ev)
    const key = (raw ?? '').toString().trim() || '(未填)'
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const sorted = Array.from(counts.entries())
    .map(([key, count]) => ({ key, label: key, count }))
    .sort((a, b) => b.count - a.count)

  if (sorted.length <= topN || !mergeOthers) return sorted.slice(0, topN)
  const head = sorted.slice(0, topN)
  const tailSum = sorted.slice(topN).reduce((s, x) => s + x.count, 0)
  if (tailSum > 0) head.push({ key: '__others', label: '其他', count: tailSum })
  return head
}

/** 联系方式细分（按 button_name 关键字） */
export function summarizeContactClicks(events: ClickEvent[]): NamedCount[] {
  const buckets: Record<string, number> = {
    电话: 0,
    微信: 0,
    邮箱: 0,
    表单: 0,
    其他: 0,
  }
  for (const ev of events) {
    if (!isContactClick(ev)) continue
    const n = (ev.button_name + ' ' + (ev.button_text ?? '')).toLowerCase()
    if (/phone|tel|电话|拨打/.test(n)) buckets['电话']++
    else if (/wechat|wx|微信|qr/.test(n)) buckets['微信']++
    else if (/email|mail|邮箱|发邮件/.test(n)) buckets['邮箱']++
    else if (/form|表单|提交|留言/.test(n)) buckets['表单']++
    else buckets['其他']++
  }
  return Object.entries(buckets)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ key: k, label: k, count: v }))
}

// =====================================================================
// Realtime 订阅
// =====================================================================

/**
 * 订阅 INSERT 事件，新数据到达即调用 callback。
 * 返回取消订阅函数；未配置 Supabase 时返回 noop。
 */
export function subscribeRealtime(callback: (ev: ClickEvent) => void): () => void {
  if (!HAS_SUPABASE || !supabase) return () => {}
  const channel = supabase
    .channel('button_click_events_dashboard')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'button_click_events' },
      (payload) => {
        callback(payload.new as ClickEvent)
      },
    )
    .subscribe()
  return () => {
    try {
      supabase.removeChannel(channel)
    } catch {
      /* ignore */
    }
  }
}

// =====================================================================
// Mock 数据（仅在 Supabase 未配置时使用）
// =====================================================================

const MOCK_BUTTONS: Array<{
  name: string
  type: string
  text: string
  page: string
}> = [
  { name: 'home_hero_primary_cta', type: 'cta', text: '立即体验', page: '/' },
  { name: 'home_hero_secondary_cta', type: 'cta', text: '观看演示', page: '/' },
  { name: 'home_contact_phone', type: 'contact', text: '电话咨询', page: '/' },
  { name: 'home_contact_wechat', type: 'contact', text: '加微信', page: '/' },
  { name: 'ops_hero_primary_cta', type: 'cta', text: '免费试用', page: '/ops' },
  { name: 'ops_hero_secondary_cta', type: 'cta', text: '看真实案例', page: '/ops' },
  { name: 'ops_contact_phone', type: 'contact', text: '电话咨询', page: '/ops' },
  { name: 'pc_hero_primary_cta', type: 'cta', text: '免费试用', page: '/site' },
  { name: 'pc_nav_产品', type: 'nav', text: '产品', page: '/site' },
  { name: 'pc_nav_案例', type: 'nav', text: '案例', page: '/site' },
  { name: 'pc_footer_admin', type: 'footer_link', text: '内容管理', page: '/site' },
]

const DEVICES = ['desktop', 'mobile', 'tablet']
const DEVICE_WEIGHTS = [0.55, 0.4, 0.05]
const SOURCES = ['direct', 'google', 'wechat', 'baidu', 'social']
const SOURCE_WEIGHTS = [0.45, 0.2, 0.18, 0.1, 0.07]

function pickWeighted<T>(items: T[], weights: number[]): T {
  const r = Math.random()
  let acc = 0
  for (let i = 0; i < items.length; i++) {
    acc += weights[i]
    if (r < acc) return items[i]
  }
  return items[items.length - 1]
}

/** 简单种子伪随机：相同输入 → 相同输出，便于截图一致性 */
function seededRand(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

function generateMockEvents(filters: DashboardFilters): ClickEvent[] {
  const days = enumerateDays(filters.startDate, filters.endDate)
  const out: ClickEvent[] = []
  const rand = seededRand(days.length * 17 + 42)

  // 每天 30-180 条，今天最多
  days.forEach((day, dayIdx) => {
    const isToday = day === todayYmd()
    const base = 60 + Math.floor(rand() * 80) + (isToday ? 60 : 0)
    for (let i = 0; i < base; i++) {
      const button = MOCK_BUTTONS[Math.floor(rand() * MOCK_BUTTONS.length)]
      if (filters.pageScope !== 'all') {
        const expected =
          filters.pageScope === 'home'
            ? '/'
            : filters.pageScope === 'ops'
              ? '/ops'
              : '/site'
        if (button.page !== expected) continue
      }
      const hour = Math.floor(rand() * 24)
      const minute = Math.floor(rand() * 60)
      const second = Math.floor(rand() * 60)
      const clicked_at = `${day}T${pad(hour)}:${pad(minute)}:${pad(second)}.000Z`
      out.push({
        id: `mock-${dayIdx}-${i}`,
        button_name: button.name,
        button_type: button.type,
        button_text: button.text,
        target_url: null,
        page_path: button.page,
        page_url: `https://example.com${button.page}`,
        referrer_source: pickWeighted(SOURCES, SOURCE_WEIGHTS),
        device_type: pickWeighted(DEVICES, DEVICE_WEIGHTS),
        browser: 'Chrome',
        session_id: `s-${Math.floor(rand() * 99999)}`,
        visitor_id: `v-${Math.floor(rand() * 9999)}`,
        clicked_at,
      })
    }
  })

  return out.sort((a, b) => (a.clicked_at < b.clicked_at ? 1 : -1))
}
