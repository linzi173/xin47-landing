import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  Download,
  MousePointerClick,
  Phone,
  RefreshCw,
  Users,
  Wifi,
} from 'lucide-react'
import {
  aggregateDaily,
  daysAgo,
  fetchClickEvents,
  groupByField,
  subscribeRealtime,
  summarizeContactClicks,
  summarizeKPIs,
  todayYmd,
  type ClickEvent,
  type DashboardFilters,
} from '@/lib/dashboardData'
import { HAS_SUPABASE } from '@/lib/supabase'
import {
  CHART_PALETTE,
  DonutChart,
  KPICard,
  PieChart,
  TrendLineChart,
} from '@/components/dashboard/Charts'

const PAGE_OPTIONS: Array<{
  value: DashboardFilters['pageScope']
  label: string
}> = [
  { value: 'all', label: '全部页面' },
  { value: 'home', label: '消费者落地页 /' },
  { value: 'ops', label: '运营人员页 /ops' },
  { value: 'pc', label: 'PC 官网 /site' },
]

export default function Dashboard() {
  const [filters, setFilters] = useState<DashboardFilters>({
    startDate: daysAgo(13),
    endDate: todayYmd(),
    pageScope: 'all',
  })
  const [events, setEvents] = useState<ClickEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [liveDot, setLiveDot] = useState(false)

  // 拉取数据
  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchClickEvents(filters)
      setEvents(data)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    reload()
  }, [reload])

  // Realtime：插入新数据时高亮 + 触发刷新
  useEffect(() => {
    const off = subscribeRealtime(() => {
      setLiveDot(true)
      window.setTimeout(() => setLiveDot(false), 1500)
      reload()
    })
    return off
  }, [reload])

  // 聚合
  const kpi = useMemo(() => summarizeKPIs(events), [events])
  const trend = useMemo(
    () => aggregateDaily(events, filters.startDate, filters.endDate),
    [events, filters.startDate, filters.endDate],
  )
  const byButtonType = useMemo(
    () =>
      groupByField(events, (e) => e.button_type || '未分类', { topN: 6 }),
    [events],
  )
  const byDevice = useMemo(
    () =>
      groupByField(events, (e) => e.device_type || '未知', {
        topN: 4,
        mergeOthers: false,
      }),
    [events],
  )
  const byPage = useMemo(
    () => groupByField(events, (e) => e.page_path || '/', { topN: 5 }),
    [events],
  )
  const byOpsButtons = useMemo(
    () =>
      groupByField(
        events.filter((e) => (e.page_path || '') === '/ops'),
        (e) => e.button_text || e.button_name,
        { topN: 8 },
      ),
    [events],
  )
  const byContactBucket = useMemo(
    () => summarizeContactClicks(events),
    [events],
  )
  const topButtons = useMemo(
    () => groupByField(events, (e) => e.button_name, { topN: 10 }),
    [events],
  )

  // CSV 导出
  const exportCsv = () => {
    const rows = [
      [
        'clicked_at',
        'button_name',
        'button_type',
        'button_text',
        'page_path',
        'device_type',
        'referrer_source',
        'visitor_id',
      ],
      ...events.map((e) => [
        e.clicked_at,
        e.button_name,
        e.button_type ?? '',
        e.button_text ?? '',
        e.page_path ?? '',
        e.device_type ?? '',
        e.referrer_source ?? '',
        e.visitor_id ?? '',
      ]),
    ]
    const csv = rows
      .map((r) =>
        r
          .map((x) => `"${String(x).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `clicks_${filters.startDate}_${filters.endDate}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="min-h-screen w-full bg-ink-950 pb-16 pt-6 text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* 顶部 */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/site"
              className="glass inline-flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:text-white"
              aria-label="返回官网"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">
                数据分析仪表板
              </h1>
              <p className="mt-1 flex items-center gap-2 text-xs text-white/55">
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${
                    liveDot
                      ? 'animate-ping bg-neon-500'
                      : HAS_SUPABASE
                        ? 'bg-neon-500'
                        : 'bg-amber-400'
                  }`}
                />
                {HAS_SUPABASE
                  ? liveDot
                    ? '收到新点击，已同步'
                    : '已连接 Supabase · 实时同步开启'
                  : '未配置 Supabase · 当前显示 mock 数据'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={reload}
              className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-white/80 hover:text-white"
            >
              <RefreshCw
                size={14}
                className={loading ? 'animate-spin' : ''}
              />
              刷新
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-white/80 hover:text-white"
            >
              <Download size={14} />
              导出 CSV
            </button>
          </div>
        </header>

        {/* 筛选条 */}
        <FilterBar filters={filters} onChange={setFilters} />

        {/* KPI 5 张卡 */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <KPICard
            label="总点击"
            value={kpi.totalClicks.toLocaleString()}
            hint={`${filters.startDate} → ${filters.endDate}`}
            accent="neon"
            icon={<MousePointerClick size={16} />}
          />
          <KPICard
            label="今日点击"
            value={kpi.todayClicks.toLocaleString()}
            hint={todayYmd()}
            accent="cyan"
            icon={<Activity size={16} />}
          />
          <KPICard
            label="独立访客"
            value={kpi.uniqueVisitors.toLocaleString()}
            hint="去重 visitor_id"
            accent="violet"
            icon={<Users size={16} />}
          />
          <KPICard
            label="运营页点击"
            value={kpi.opsClicks.toLocaleString()}
            hint="来自 /ops 页面"
            accent="amber"
            icon={<Wifi size={16} />}
          />
          <KPICard
            label="联系方式点击"
            value={kpi.contactClicks.toLocaleString()}
            hint="contact / phone / wechat"
            accent="neon"
            icon={<Phone size={16} />}
          />
        </section>

        {/* 趋势图（占满宽） */}
        <section className="mt-6">
          <ChartCard
            title="点击趋势"
            subtitle={`${filters.startDate} 至 ${filters.endDate}`}
          >
            <TrendLineChart data={trend} />
          </ChartCard>
        </section>

        {/* 饼图 / 环形 / 来源 三栏 */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <ChartCard title="按按钮类型分布（饼图）" subtitle="button_type 维度">
            <PieChart data={byButtonType} size={200} title="按钮类型分布" />
          </ChartCard>
          <ChartCard title="按页面分布（环形图）" subtitle="page_path 维度">
            <DonutChart
              data={byPage}
              size={200}
              centerLabel="页面总数"
              centerValue={byPage.length}
              title="页面分布"
            />
          </ChartCard>
          <ChartCard title="联系方式分析" subtitle="contact / phone / wechat / email">
            {byContactBucket.length > 0 ? (
              <DonutChart
                data={byContactBucket}
                size={200}
                centerLabel="联系点击"
                centerValue={kpi.contactClicks}
                title="联系方式分析"
              />
            ) : (
              <div className="grid h-[200px] place-items-center rounded-xl border border-white/5 bg-white/5 text-xs text-white/40">
                当前筛选范围内无联系类点击
              </div>
            )}
          </ChartCard>
        </section>

        {/* 运营人员分析 + 设备分布 */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard
              title="运营人员页热门按钮"
              subtitle="page_path = /ops 的按钮排行"
            >
              {byOpsButtons.length > 0 ? (
                <BarList items={byOpsButtons} />
              ) : (
                <div className="grid h-[200px] place-items-center text-xs text-white/40">
                  当前筛选范围内 /ops 页面无点击
                </div>
              )}
            </ChartCard>
          </div>
          <ChartCard title="设备类型" subtitle="device_type">
            <PieChart data={byDevice} size={180} title="设备类型" />
          </ChartCard>
        </section>

        {/* 热门按钮总表 */}
        <section className="mt-6">
          <ChartCard
            title="热门按钮 TOP 10"
            subtitle="按 button_name 聚合 · 当前筛选范围内"
          >
            <TopButtonsTable rows={topButtons} total={kpi.totalClicks} />
          </ChartCard>
        </section>

        {/* 明细 */}
        <section className="mt-6">
          <ChartCard title="最近点击明细" subtitle="最多展示 50 条">
            <RecentEventsTable events={events.slice(0, 50)} />
          </ChartCard>
        </section>
      </div>
    </main>
  )
}

// =====================================================================
// 子组件
// =====================================================================

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <div className="glass-strong relative overflow-hidden rounded-2xl p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && (
          <span className="text-[11px] text-white/40">{subtitle}</span>
        )}
      </div>
      {children}
    </div>
  )
}

function FilterBar({
  filters,
  onChange,
}: {
  filters: DashboardFilters
  onChange: (f: DashboardFilters) => void
}) {
  const presets: Array<{ label: string; days: number }> = [
    { label: '今天', days: 0 },
    { label: '近 7 天', days: 6 },
    { label: '近 14 天', days: 13 },
    { label: '近 30 天', days: 29 },
  ]
  return (
    <div className="glass-strong mt-5 flex flex-wrap items-center gap-3 rounded-2xl p-3.5">
      <span className="text-xs text-white/55">日期范围</span>
      <input
        type="date"
        value={filters.startDate}
        max={filters.endDate}
        onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
        className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white/85 focus:border-neon-500 focus:outline-none"
      />
      <span className="text-white/40">—</span>
      <input
        type="date"
        value={filters.endDate}
        min={filters.startDate}
        max={todayYmd()}
        onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
        className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white/85 focus:border-neon-500 focus:outline-none"
      />

      <div className="ml-1 flex flex-wrap items-center gap-1">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                startDate: daysAgo(p.days),
                endDate: todayYmd(),
              })
            }
            className="rounded-full px-2.5 py-1 text-[11px] text-white/60 hover:bg-white/10 hover:text-white"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span className="text-xs text-white/55">页面</span>
        <select
          value={filters.pageScope}
          onChange={(e) =>
            onChange({
              ...filters,
              pageScope: e.target.value as DashboardFilters['pageScope'],
            })
          }
          className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white/85 focus:border-neon-500 focus:outline-none"
        >
          {PAGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-ink-950">
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function BarList({
  items,
}: {
  items: Array<{ key: string; label: string; count: number }>
}) {
  const max = Math.max(1, ...items.map((i) => i.count))
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => {
        const pct = (it.count / max) * 100
        const color = CHART_PALETTE[i % CHART_PALETTE.length]
        return (
          <li key={it.key} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="truncate text-white/80">{it.label}</span>
              <span className="font-mono text-white/55">{it.count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${color}, ${color}80)`,
                  boxShadow: `0 0 12px ${color}55`,
                }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function TopButtonsTable({
  rows,
  total,
}: {
  rows: Array<{ key: string; label: string; count: number }>
  total: number
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="text-white/45">
            <th className="py-2 font-medium">#</th>
            <th className="py-2 font-medium">按钮</th>
            <th className="py-2 font-medium">点击</th>
            <th className="py-2 font-medium">占比</th>
            <th className="py-2 font-medium">分布</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center text-white/40">
                暂无数据
              </td>
            </tr>
          )}
          {rows.map((r, i) => {
            const pct = total > 0 ? (r.count / total) * 100 : 0
            const color = CHART_PALETTE[i % CHART_PALETTE.length]
            return (
              <tr
                key={r.key}
                className="border-t border-white/5 text-white/80"
              >
                <td className="py-2.5 font-mono text-white/45">
                  {String(i + 1).padStart(2, '0')}
                </td>
                <td className="py-2.5">
                  <span className="font-mono">{r.label}</span>
                </td>
                <td className="py-2.5 font-mono">{r.count}</td>
                <td className="py-2.5 font-mono text-white/55">
                  {pct.toFixed(1)}%
                </td>
                <td className="py-2.5">
                  <div className="h-2 w-32 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function RecentEventsTable({ events }: { events: ClickEvent[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="text-white/45">
            <th className="py-2 font-medium">时间</th>
            <th className="py-2 font-medium">按钮</th>
            <th className="py-2 font-medium">类型</th>
            <th className="py-2 font-medium">页面</th>
            <th className="py-2 font-medium">设备</th>
            <th className="py-2 font-medium">来源</th>
          </tr>
        </thead>
        <tbody>
          {events.length === 0 && (
            <tr>
              <td colSpan={6} className="py-6 text-center text-white/40">
                当前筛选范围内暂无点击
              </td>
            </tr>
          )}
          {events.map((e) => (
            <tr
              key={e.id}
              className="border-t border-white/5 text-white/80"
            >
              <td className="py-2 font-mono text-white/55">
                {formatTime(e.clicked_at)}
              </td>
              <td className="py-2">
                <span className="font-mono">{e.button_name}</span>
                {e.button_text && (
                  <span className="ml-2 text-white/45">
                    · {e.button_text}
                  </span>
                )}
              </td>
              <td className="py-2 text-white/55">{e.button_type ?? '—'}</td>
              <td className="py-2 font-mono text-white/55">
                {e.page_path ?? '—'}
              </td>
              <td className="py-2 text-white/55">{e.device_type ?? '—'}</td>
              <td className="py-2 text-white/55">
                {e.referrer_source ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
