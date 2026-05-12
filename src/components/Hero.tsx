import { ArrowRight, ChevronDown, Play, Sparkles } from 'lucide-react'
import Logo from './Logo'
import RippleButton from './RippleButton'
import { HERO, type HeroContent } from '@/config/brand'

interface HeroProps {
  content?: HeroContent
  /** 用于追踪标识前缀，避免不同页面相同按钮名混淆，如 "home_" / "ops_" */
  trackPrefix?: string
}

export default function Hero({ content = HERO, trackPrefix = 'home_' }: HeroProps) {
  const HERO_C = content
  return (
    <section
      id="hero"
      className="bg-aurora relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* 背景网格 */}
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />

      {/* 顶部导航 */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8">
        <Logo size="md" />
        <a
          href="#contact"
          className="glass press inline-flex h-9 items-center rounded-full px-4 text-sm font-medium"
        >
          联系我们
        </a>
      </header>

      {/* 主体 */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-12 pt-8 text-center sm:px-8">
        {/* badge */}
        <div className="animate-fade-up glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs">
          <Sparkles size={14} className="text-neon-500" />
          <span className="text-white/80">{HERO_C.badge}</span>
        </div>

        {/* 主标题 */}
        <h1
          className="animate-fade-up text-balance text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl"
          style={{ animationDelay: '60ms' }}
        >
          {HERO_C.title1}
          <span className="text-gradient-neon"> {HERO_C.titleHighlight}</span>
          {HERO_C.title2}
        </h1>

        {/* 副标题 */}
        <p
          className="animate-fade-up mt-5 max-w-md text-base leading-relaxed text-white/70 sm:text-lg"
          style={{ animationDelay: '140ms' }}
        >
          {HERO_C.subtitle}
        </p>

        {/* 3D 产品图 */}
        <DeviceMock />

        {/* CTA */}
        <div
          className="animate-fade-up mt-2 flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center"
          style={{ animationDelay: '300ms' }}
        >
          <RippleButton
            variant="primary"
            size="lg"
            fullWidth
            icon={<ArrowRight size={18} />}
            href="#contact"
            track={{
              button_name: `${trackPrefix}hero_primary_cta`,
              button_type: 'cta',
              button_text: HERO_C.primaryCta,
            }}
          >
            {HERO_C.primaryCta}
          </RippleButton>
          <RippleButton
            variant="secondary"
            size="lg"
            fullWidth
            icon={<Play size={16} />}
            href="#features"
            track={{
              button_name: `${trackPrefix}hero_secondary_cta`,
              button_type: 'cta',
              button_text: HERO_C.secondaryCta,
            }}
          >
            {HERO_C.secondaryCta}
          </RippleButton>
        </div>
      </div>

      {/* 滚动指引 */}
      <a
        href="#pain-points"
        className="relative z-10 mb-3 flex flex-col items-center text-white/50 transition-colors hover:text-white"
        aria-label="向下滚动"
      >
        <span className="text-[11px] tracking-[0.3em]">SCROLL</span>
        <ChevronDown size={18} className="animate-bounce" />
      </a>
    </section>
  )
}

/** 3D 产品图（CSS 模拟） */
function DeviceMock() {
  return (
    <div
      className="device-mock animate-fade-up relative my-8 w-full max-w-[320px]"
      style={{ animationDelay: '220ms' }}
    >
      {/* 光晕 */}
      <div
        aria-hidden
        className="absolute inset-x-6 -bottom-6 h-16 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,255,136,0.45), transparent 70%)',
        }}
      />

      <div className="device animate-float relative">
        {/* 手机外框 */}
        <div
          className="relative mx-auto aspect-[9/16] w-full overflow-hidden rounded-[2.2rem] border border-white/15 p-2"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.02))',
            boxShadow:
              '0 30px 80px -10px rgba(0,212,255,0.35), inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
        >
          {/* 屏幕 */}
          <div className="device-screen relative h-full w-full overflow-hidden rounded-[1.7rem]">
            {/* 顶部刘海 */}
            <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-black/80" />

            {/* 屏内卡片 */}
            <div className="relative z-10 flex h-full flex-col gap-3 p-5 pt-10">
              <div className="flex items-center justify-between">
                <div className="text-[10px] tracking-widest text-neon-500">
                  ZHILIAN · AI
                </div>
                <div className="h-2 w-2 animate-pulse rounded-full bg-neon-500 shadow-glow" />
              </div>

              <div className="glass-strong rounded-xl p-3">
                <div className="text-[10px] text-white/50">实时智能</div>
                <div className="mt-1 text-lg font-bold text-gradient-neon">
                  +318% ROI
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="beam h-full w-2/3 rounded-full" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <MiniStat label="任务" value="1,284" />
                <MiniStat label="模型" value="42" />
              </div>

              <div className="glass relative flex-1 overflow-hidden rounded-xl p-3">
                <div className="text-[10px] text-white/50">AI 决策建议</div>
                <ul className="mt-2 space-y-1.5 text-[11px] text-white/85">
                  <li className="flex items-center gap-1.5">
                    <Dot /> 优化获客渠道分配
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Dot /> 自动重试 3 个低效任务
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Dot /> 库存预警 · 华东
                  </li>
                </ul>
                <div className="beam absolute bottom-0 left-0 h-px w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-2.5">
      <div className="text-[9px] text-white/50">{label}</div>
      <div className="mt-0.5 font-mono text-base font-semibold text-white">
        {value}
      </div>
    </div>
  )
}

function Dot() {
  return <span className="inline-block h-1 w-1 rounded-full bg-cyan2-500" />
}
