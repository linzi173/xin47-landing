import {
  HAS_SUPABASE,
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  supabase,
} from './supabase'
import {
  getSessionId,
  getVisitorId,
  parseReferrerSource,
  parseUA,
} from './ua'

// =====================================================================
// 类型
// =====================================================================

export interface TrackPayload {
  /** 业务名（必填） */
  button_name: string
  /** 类型：cta / nav / social / download / form ... */
  button_type?: string
  /** 跳转目标 */
  target_url?: string
  /** DOM id */
  button_id?: string
  /** 可见文案 */
  button_text?: string
}

interface UTMParams {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
}

export interface InitOptions {
  /** 自动捕获全局点击（默认 true） */
  autoTrackClicks?: boolean
  /** 调试日志（默认 import.meta.env.DEV） */
  debug?: boolean
}

// =====================================================================
// 首次触达持久化（避免 SPA 内跳转 / 刷新后丢失原始来源）
// =====================================================================

const FIRST_TOUCH_UTM_KEY = '__ft_utm'
const FIRST_TOUCH_REFERRER_KEY = '__ft_ref'

function readCurrentUTM(): UTMParams {
  if (typeof window === 'undefined') return {}
  try {
    const p = new URL(window.location.href).searchParams
    const utm: UTMParams = {}
    const k = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const
    for (const key of k) {
      const v = p.get(key)
      if (v) utm[key] = v
    }
    return utm
  } catch {
    return {}
  }
}

function persistFirstTouch() {
  try {
    // UTM 首次触达
    const cur = readCurrentUTM()
    if (Object.keys(cur).length > 0 && !localStorage.getItem(FIRST_TOUCH_UTM_KEY)) {
      localStorage.setItem(FIRST_TOUCH_UTM_KEY, JSON.stringify(cur))
    }
    // referrer 首次触达（外站）
    if (
      document.referrer &&
      !localStorage.getItem(FIRST_TOUCH_REFERRER_KEY)
    ) {
      try {
        const host = new URL(document.referrer).hostname
        if (host && host !== location.hostname) {
          localStorage.setItem(FIRST_TOUCH_REFERRER_KEY, document.referrer)
        }
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* storage unavailable */
  }
}

function getFirstTouchUTM(): UTMParams {
  try {
    const v = localStorage.getItem(FIRST_TOUCH_UTM_KEY)
    return v ? (JSON.parse(v) as UTMParams) : {}
  } catch {
    return {}
  }
}

function getFirstTouchReferrer(): string {
  try {
    return localStorage.getItem(FIRST_TOUCH_REFERRER_KEY) || ''
  } catch {
    return ''
  }
}

/**
 * 智能来源解析（按用户要求的优先级）：
 *   1) UTM 参数（当前 URL 优先 → 首次触达 fallback）
 *   2) referrer 域名（当前 referrer 优先 → 首次触达 fallback）
 *   3) direct
 *
 * 返回的 utm 与 referrer_source 都会写入 DB；视图层用 COALESCE 二次合并。
 */
function resolveSource() {
  const currentUtm = readCurrentUTM()
  const firstTouchUtm = getFirstTouchUTM()
  const utm: UTMParams =
    Object.keys(currentUtm).length > 0 ? currentUtm : firstTouchUtm

  const referrer_url = document.referrer || getFirstTouchReferrer() || ''

  // 优先级：UTM 来源 → referrer 域名 → direct
  let referrer_source: string
  if (utm.utm_source) {
    referrer_source = utm.utm_source
  } else if (referrer_url) {
    referrer_source = parseReferrerSource(referrer_url)
  } else {
    referrer_source = 'direct'
  }

  return { utm, referrer_url: referrer_url || null, referrer_source }
}

// =====================================================================
// Payload 构造
// =====================================================================

function buildEventRow(payload: TrackPayload) {
  const ua = parseUA()
  const { utm, referrer_url, referrer_source } = resolveSource()

  return {
    // 按钮信息
    button_name: payload.button_name,
    button_type: payload.button_type ?? null,
    button_id: payload.button_id ?? null,
    button_text: payload.button_text ?? null,
    target_url: payload.target_url ?? null,

    // 位置
    page_url: window.location.href,
    page_path: window.location.pathname,
    page_title: document.title,

    // 来源
    referrer_url,
    referrer_source,
    ...utm,

    // 设备
    device_type: ua.device_type,
    browser: ua.browser,
    browser_version: ua.browser_version,
    os: ua.os,
    os_version: ua.os_version,
    user_agent: navigator.userAgent,
    screen_resolution: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language,

    // 会话
    session_id: getSessionId(),
    visitor_id: getVisitorId(),

    clicked_at: new Date().toISOString(),
  }
}

// =====================================================================
// 异步上报：fetch + keepalive（页面跳转 / 关闭也能送达）
// =====================================================================

let debugLog = false

function log(...args: unknown[]) {
  if (debugLog) console.info('[track]', ...args)
}

async function sendEvent(row: ReturnType<typeof buildEventRow>): Promise<void> {
  if (!HAS_SUPABASE) {
    log('(mock, no supabase config)', row)
    return
  }

  // 优先用 fetch + keepalive：发起后立即返回，浏览器在后台投递
  // 即使页面跳转 / 关闭也能成功送达，且不阻塞用户操作
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/button_click_events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      keepalive: true,
      mode: 'cors',
      credentials: 'omit',
    })
    if (!res.ok) {
      log('insert non-2xx', res.status, await res.text().catch(() => ''))
      // 降级：再试一次 supabase JS（开发环境调试更友好）
      if (supabase) {
        const { error } = await supabase.from('button_click_events').insert(row)
        if (error) log('fallback insert error', error)
      }
    } else {
      log('sent', row.button_name)
    }
  } catch (e) {
    log('fetch exception', e)
    // 兜底降级
    if (supabase) {
      try {
        await supabase.from('button_click_events').insert(row)
      } catch (e2) {
        log('fallback exception', e2)
      }
    }
  }
}

// =====================================================================
// 公共 API
// =====================================================================

/**
 * 手动上报（带完整业务字段）。组件可直接调用。
 * 使用场景：表单提交、富数据按钮、自定义事件等。
 */
export async function trackButtonClick(payload: TrackPayload): Promise<void> {
  // fire-and-forget，绝不抛错给业务
  try {
    const row = buildEventRow(payload)
    void sendEvent(row)
  } catch (e) {
    log('build exception', e)
  }
}

// =====================================================================
// 自动全局点击捕获
// =====================================================================

/** 沿 DOM 向上查找第一个可追踪的元素（按钮 / 链接 / data-track-name） */
function findTrackable(target: EventTarget | null):
  | {
      el: HTMLElement
      payload: TrackPayload
    }
  | null {
  let el = target as HTMLElement | null
  while (el && el !== document.body && el !== document.documentElement) {
    // 已显式标记跳过
    if (el.dataset?.trackSkip === 'true') return null

    // 1. 显式 data-track-* 优先（最强）
    const explicit = el.dataset?.trackName
    if (explicit) {
      return {
        el,
        payload: {
          button_name: explicit,
          button_type: el.dataset.trackType || el.tagName.toLowerCase(),
          button_text:
            el.dataset.trackText ||
            (el.textContent || '').trim().slice(0, 80) ||
            undefined,
          button_id: el.id || undefined,
          target_url:
            el.dataset.trackTarget ||
            (el as HTMLAnchorElement).href ||
            undefined,
        },
      }
    }

    // 2. 自动识别：button / a / [role=button]
    const tag = el.tagName
    const role = el.getAttribute('role')
    if (tag === 'BUTTON' || tag === 'A' || role === 'button') {
      const text = (el.textContent || '').trim().slice(0, 80)
      const aria = el.getAttribute('aria-label') || ''
      const href = (el as HTMLAnchorElement).href || undefined
      const name = text || aria || href || el.id || ''
      // 过滤无意义点击（无文案 + 无链接 + 无 id）
      if (!name) return null

      return {
        el,
        payload: {
          button_name: name.slice(0, 80),
          button_type: tag === 'A' ? 'link' : 'button',
          button_text: text || aria || undefined,
          button_id: el.id || undefined,
          target_url: href,
        },
      }
    }

    el = el.parentElement
  }
  return null
}

let inited = false

function onGlobalClick(e: MouseEvent) {
  // 仅响应主键点击（左键）
  if (e.button !== 0) return
  const found = findTrackable(e.target)
  if (!found) return
  // 异步派发，绝不阻塞默认行为（passive listener 已确保不可 preventDefault）
  void trackButtonClick(found.payload)
}

/**
 * 启动追踪 SDK：
 * - 持久化首次触达 UTM / referrer
 * - 注册全局点击监听（捕获阶段，被动模式）
 *
 * 在 main.tsx 入口处调用一次即可。重复调用安全（幂等）。
 */
export function initTracker(opts: InitOptions = {}) {
  if (inited) return
  inited = true

  debugLog = opts.debug ?? import.meta.env.DEV

  if (typeof window === 'undefined') return

  persistFirstTouch()

  if (opts.autoTrackClicks !== false) {
    document.addEventListener('click', onGlobalClick, {
      capture: true,
      passive: true,
    })
  }

  log('initialized', { hasSupabase: HAS_SUPABASE })
}
