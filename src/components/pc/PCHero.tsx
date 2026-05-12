import { useRef } from 'react'
import { ArrowRight, Play, Sparkles } from 'lucide-react'
import { useContent } from '@/store/useContent'
import { useParallax } from '@/hooks/motion'
import { CountUp } from '@/components/motion/CountUp'
import { Reveal } from '@/components/motion/Reveal'

export default function PCHero() {
  const { hero } = useContent()

  return (
    <section
      id="hero"
      className="bg-aurora relative overflow-hidden pt-32 lg:pt-40"
    >
      {/* 背景网格 + 极光光斑 */}
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -z-0 h-[600px] w-[1100px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(closest-side, rgba(0,255,136,0.25), transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-12 lg:px-12 lg:pb-28">
        {/* 左侧文案 */}
        <div className="lg:col-span-7">
          <Reveal className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs">
            <Sparkles size={14} className="text-neon-500" />
            <span className="text-white/80">{hero.badge}</span>
          </Reveal>

          <Reveal
            as="h1"
            delay={60}
            className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
          >
            {hero.titlePrefix}
            <span className="text-gradient-flow">{hero.titleHighlight}</span>
            {hero.titleSuffix}
          </Reveal>

          <Reveal
            as="p"
            delay={140}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg"
          >
            {hero.subtitle}
          </Reveal>

          <Reveal delay={220} className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={hero.primaryCta.href}
              className="press pulse-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-ink-950 shadow-glow"
              style={{
                background:
                  'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
              }}
              data-track-name="pc_hero_primary_cta"
              data-track-type="cta"
              data-track-text={hero.primaryCta.label}
            >
              {hero.primaryCta.label}
              <ArrowRight size={16} />
            </a>
            <a
              href={hero.secondaryCta.href}
              className="press glass-strong inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white hover:bg-white/15"
              data-track-name="pc_hero_secondary_cta"
              data-track-type="cta"
              data-track-text={hero.secondaryCta.label}
            >
              <Play size={14} />
              {hero.secondaryCta.label}
            </a>
          </Reveal>

          {/* 数据指标 */}
          {hero.stats.length > 0 && (
            <Reveal
              as="dl"
              delay={300}
              className="mt-12 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4"
            >
              {hero.stats.map((s, i) => (
                <div key={s.label}>
                  <dt className="text-2xl font-bold text-white sm:text-3xl">
                    <CountUp
                      value={s.value}
                      duration={1400}
                      delay={300 + i * 120}
                      className="text-gradient-neon"
                    />
                  </dt>
                  <dd className="mt-1 text-xs text-white/55 sm:text-sm">
                    {s.label}
                  </dd>
                </div>
              ))}
            </Reveal>
          )}
        </div>

        {/* 右侧装饰图（挂视差） */}
        <div className="relative mt-14 hidden lg:col-span-5 lg:mt-0 lg:block">
          <PCHeroVisual />
        </div>
      </div>
    </section>
  )
}

/** 抽象的 dashboard 卡片视觉 —— 纯 CSS 实现 + 鼠标视差 */
function PCHeroVisual() {
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useParallax<HTMLDivElement>({
    strength: 14,
    tilt: 8,
    hostRef: stageRef,
  })

  return (
    <div
      ref={stageRef}
      className="parallax-stage relative mx-auto aspect-[5/6] w-full max-w-md"
    >
      {/* 背景大卡片（受视差控制） */}
      <div
        ref={tiltRef}
        className="parallax-tilt glass-strong absolute inset-0 rounded-3xl border border-white/10 p-5"
      >
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-[11px] text-white/50">
            ZHILIAN · Dashboard
          </span>
        </div>

        {/* 折线区块 */}
        <div className="mt-4 rounded-xl bg-black/30 p-4">
          <div className="flex items-end justify-between text-[10px] text-white/50">
            <span>本周转化</span>
            <span className="text-neon-500">+318%</span>
          </div>
          <svg
            viewBox="0 0 220 80"
            className="mt-2 h-20 w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00ff88" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#00ff88" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,60 L30,55 L60,45 L90,50 L120,30 L150,35 L180,15 L220,20 L220,80 L0,80 Z"
              fill="url(#g)"
            />
            <path
              d="M0,60 L30,55 L60,45 L90,50 L120,30 L150,35 L180,15 L220,20"
              fill="none"
              stroke="#00ff88"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* 小卡片网格 */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          {[
            { label: 'GMV', value: '¥ 12.8M', accent: 'text-cyan2-400' },
            { label: '会话', value: '480K', accent: 'text-neon-500' },
            { label: 'ARPU', value: '¥ 268', accent: 'text-neon-500' },
            { label: '留存', value: '68.4%', accent: 'text-cyan2-400' },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-white/10 bg-black/20 p-3"
            >
              <div className="text-[10px] text-white/50">{c.label}</div>
              <div className={`mt-1 text-base font-semibold ${c.accent}`}>
                {c.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 漂浮 chip（与 tilt 同步轻微偏移） */}
      <div
        className="glass-strong floating absolute -left-6 top-10 rounded-2xl px-3 py-2 text-[11px] shadow-glow-cyan"
        style={{ animationDelay: '300ms' }}
      >
        <span className="text-cyan2-400">AI 提醒</span>
        <div className="text-white/80">建议给 12K 高价值用户推送新券</div>
      </div>
      <div
        className="glass-strong floating absolute -right-4 bottom-12 rounded-2xl px-3 py-2 text-[11px] shadow-glow"
        style={{ animationDelay: '900ms' }}
      >
        <span className="text-neon-500">自动报表</span>
        <div className="text-white/80">月报已生成，点此查看</div>
      </div>
    </div>
  )
}
