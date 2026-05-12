import type { ReactNode } from 'react'
import type { DailyPoint, NamedCount } from '@/lib/dashboardData'

// =====================================================================
// 配色（与设计系统一致）
// =====================================================================

export const CHART_PALETTE = [
  '#00ff88', // neon green
  '#00d4ff', // cyan blue
  '#a78bfa', // violet
  '#fbbf24', // amber
  '#f472b6', // pink
  '#34d399', // emerald
  '#60a5fa', // sky
  '#fb7185', // rose
  '#9ca3af', // gray (其他)
]

// =====================================================================
// KPI 卡片
// =====================================================================

export function KPICard({
  label,
  value,
  hint,
  accent = 'neon',
  icon,
}: {
  label: string
  value: ReactNode
  hint?: string
  accent?: 'neon' | 'cyan' | 'violet' | 'amber'
  icon?: ReactNode
}) {
  const accentMap: Record<string, string> = {
    neon: 'text-neon-500',
    cyan: 'text-cyan2-400',
    violet: 'text-[#a78bfa]',
    amber: 'text-[#fbbf24]',
  }
  return (
    <div className="glass-strong relative overflow-hidden rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-white/55">{label}</span>
        {icon && (
          <span className={`opacity-70 ${accentMap[accent]}`}>{icon}</span>
        )}
      </div>
      <div className={`mt-3 text-3xl font-extrabold ${accentMap[accent]}`}>
        {value}
      </div>
      {hint && <div className="mt-1 text-[11px] text-white/45">{hint}</div>}
      <span className="beam absolute bottom-0 left-0 h-px w-full opacity-60" />
    </div>
  )
}

// =====================================================================
// 趋势折线图（点击趋势）
// =====================================================================

export function TrendLineChart({
  data,
  height = 220,
  color = CHART_PALETTE[0],
}: {
  data: DailyPoint[]
  height?: number
  color?: string
}) {
  const W = 720
  const H = height
  const PADX = 36
  const PADY = 20
  const innerW = W - PADX * 2
  const innerH = H - PADY * 2

  if (data.length === 0) return <EmptyChart height={H} />

  const max = Math.max(1, ...data.map((d) => d.count))
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW

  const points = data.map((d, i) => ({
    x: PADX + i * stepX,
    y: PADY + innerH - (d.count / max) * innerH,
    day: d.day,
    count: d.count,
  }))

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    linePath +
    ` L ${points[points.length - 1].x.toFixed(1)} ${H - PADY}` +
    ` L ${points[0].x.toFixed(1)} ${H - PADY} Z`

  // X 轴标签：最多显示 ~6 个
  const labelEvery = Math.max(1, Math.ceil(data.length / 6))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="点击趋势"
    >
      <defs>
        <linearGradient id="trend-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 网格 + Y 轴 4 刻度 */}
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = PADY + innerH * t
        const v = Math.round(max * (1 - t))
        return (
          <g key={t}>
            <line
              x1={PADX}
              x2={W - PADX}
              y1={y}
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 3"
            />
            <text
              x={PADX - 8}
              y={y + 4}
              textAnchor="end"
              className="fill-white/40"
              fontSize="10"
            >
              {v}
            </text>
          </g>
        )
      })}

      {/* 区域 */}
      <path d={areaPath} fill="url(#trend-area)" />

      {/* 折线 */}
      <path d={linePath} fill="none" stroke={color} strokeWidth="2" />

      {/* 数据点 */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill={color}>
            <title>{`${p.day}：${p.count} 次点击`}</title>
          </circle>
        </g>
      ))}

      {/* X 轴标签 */}
      {points.map((p, i) =>
        i % labelEvery === 0 || i === points.length - 1 ? (
          <text
            key={`x-${i}`}
            x={p.x}
            y={H - 4}
            textAnchor="middle"
            className="fill-white/40"
            fontSize="10"
          >
            {p.day.slice(5)}
          </text>
        ) : null,
      )}
    </svg>
  )
}

// =====================================================================
// 饼图
// =====================================================================

interface PieSlice {
  label: string
  count: number
  pct: number
  color: string
}

function buildPieSlices(data: NamedCount[]): PieSlice[] {
  const total = data.reduce((s, d) => s + d.count, 0) || 1
  return data.map((d, i) => ({
    label: d.label,
    count: d.count,
    pct: d.count / total,
    color: CHART_PALETTE[i % CHART_PALETTE.length],
  }))
}

/** 计算饼图扇形 d 属性 */
function arcPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
  innerR = 0,
): string {
  const toXY = (a: number, rad: number) => [
    cx + Math.cos(a) * rad,
    cy + Math.sin(a) * rad,
  ]
  const [sx, sy] = toXY(startAngle, r)
  const [ex, ey] = toXY(endAngle, r)
  const large = endAngle - startAngle > Math.PI ? 1 : 0
  if (innerR <= 0) {
    return `M ${cx} ${cy} L ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`
  }
  const [isx, isy] = toXY(endAngle, innerR)
  const [iex, iey] = toXY(startAngle, innerR)
  return (
    `M ${sx.toFixed(2)} ${sy.toFixed(2)}` +
    ` A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}` +
    ` L ${isx.toFixed(2)} ${isy.toFixed(2)}` +
    ` A ${innerR} ${innerR} 0 ${large} 0 ${iex.toFixed(2)} ${iey.toFixed(2)} Z`
  )
}

export function PieChart({
  data,
  size = 200,
  title,
}: {
  data: NamedCount[]
  size?: number
  title?: string
}) {
  if (data.length === 0) return <EmptyChart height={size} />
  const slices = buildPieSlices(data)
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 4

  let a = -Math.PI / 2
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} role="img" aria-label={title}>
        {slices.map((s, i) => {
          const start = a
          const end = a + s.pct * Math.PI * 2
          a = end
          return (
            <path
              key={i}
              d={arcPath(cx, cy, r, start, end)}
              fill={s.color}
              stroke="rgba(0,0,0,0.4)"
              strokeWidth="1"
            >
              <title>{`${s.label}：${s.count}（${(s.pct * 100).toFixed(1)}%）`}</title>
            </path>
          )
        })}
      </svg>
      <Legend slices={slices} />
    </div>
  )
}

// =====================================================================
// 环形图
// =====================================================================

export function DonutChart({
  data,
  size = 200,
  thickness = 28,
  centerLabel,
  centerValue,
  title,
}: {
  data: NamedCount[]
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: ReactNode
  title?: string
}) {
  if (data.length === 0) return <EmptyChart height={size} />
  const slices = buildPieSlices(data)
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 4
  const innerR = r - thickness
  let a = -Math.PI / 2

  return (
    <div className="flex items-center gap-5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label={title}>
          {slices.map((s, i) => {
            const start = a
            const end = a + s.pct * Math.PI * 2
            a = end
            return (
              <path
                key={i}
                d={arcPath(cx, cy, r, start, end, innerR)}
                fill={s.color}
              >
                <title>{`${s.label}：${s.count}（${(s.pct * 100).toFixed(1)}%）`}</title>
              </path>
            )
          })}
        </svg>
        {(centerLabel || centerValue !== undefined) && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div>
              {centerValue !== undefined && (
                <div className="text-2xl font-extrabold text-white">
                  {centerValue}
                </div>
              )}
              {centerLabel && (
                <div className="mt-0.5 text-[11px] text-white/55">
                  {centerLabel}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <Legend slices={slices} />
    </div>
  )
}

// =====================================================================
// 图例 / 空态
// =====================================================================

function Legend({ slices }: { slices: PieSlice[] }) {
  return (
    <ul className="grid flex-1 grid-cols-1 gap-1.5 text-xs">
      {slices.map((s) => (
        <li key={s.label} className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 truncate text-white/75">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ background: s.color }}
            />
            <span className="truncate">{s.label}</span>
          </span>
          <span className="shrink-0 font-mono text-white/55">
            {s.count}{' '}
            <span className="text-white/35">
              ({(s.pct * 100).toFixed(1)}%)
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function EmptyChart({ height }: { height: number }) {
  return (
    <div
      className="grid w-full place-items-center rounded-xl border border-white/5 bg-white/5 text-xs text-white/40"
      style={{ height }}
    >
      暂无数据
    </div>
  )
}
