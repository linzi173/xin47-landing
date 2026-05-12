import {
  Bolt,
  Database,
  Globe,
  Shield,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { useContent } from '@/store/useContent'
import { Reveal } from '@/components/motion/Reveal'

const ICONS: Record<string, LucideIcon> = {
  Bolt,
  Database,
  Globe,
  Shield,
  Sparkles,
  Workflow,
}

export default function PCFeatures() {
  const { features } = useContent()

  return (
    <section id="features" className="section bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 35% at 50% 0%, rgba(0,255,136,0.08), transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* 标题 */}
        <div className="text-center">
          <Reveal className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] text-neon-500">
            <span className="h-px w-6 bg-neon-500/60" />
            {features.eyebrow}
            <span className="h-px w-6 bg-neon-500/60" />
          </Reveal>
          <Reveal
            as="h2"
            delay={80}
            className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl"
          >
            {features.titlePrefix}
            <span className="text-gradient-flow">{features.titleHighlight}</span>
          </Reveal>
          {features.desc && (
            <Reveal
              as="p"
              delay={160}
              className="mx-auto mt-4 max-w-2xl text-sm text-white/60 sm:text-base"
            >
              {features.desc}
            </Reveal>
          )}
        </div>

        {/* 卡片网格 */}
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {features.items.map((f, i) => {
            const Icon = ICONS[f.icon] ?? Sparkles
            return (
              <Reveal
                as="li"
                key={f.title}
                delay={i * 80}
                className="glass-strong hover-lift group relative overflow-hidden rounded-2xl p-6 lg:p-7"
                data-track-name={`pc_feature_${f.title}`}
                data-track-type="feature_card"
              >
                <span className="beam absolute left-0 top-0 h-px w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="flex items-center gap-3">
                  <div
                    className="grid h-12 w-12 place-items-center rounded-xl"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(0,255,136,0.18), rgba(0,212,255,0.18))',
                      boxShadow:
                        'inset 0 1px 0 rgba(255,255,255,0.18), 0 0 0 1px rgba(0,255,136,0.25)',
                    }}
                  >
                    <Icon size={22} className="text-neon-500" />
                  </div>
                  <span className="rounded-full border border-cyan2-500/30 px-2.5 py-0.5 text-[10px] font-medium text-cyan2-400">
                    {f.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  {f.desc}
                </p>

                <span className="absolute right-5 top-5 font-mono text-xs text-white/15">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
