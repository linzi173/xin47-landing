import {
  BarChart3,
  Database,
  FileText,
  Sparkles,
  UserCheck,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import {
  CORE_FEATURES,
  CORE_FEATURES_HEADING,
  type CoreFeatureItem,
  type SectionHeading as SectionHeadingConfig,
} from '@/config/brand'
import SectionHeading from './SectionHeading'

const ICONS: Record<CoreFeatureItem['icon'], LucideIcon> = {
  Database,
  Workflow,
  Sparkles,
  BarChart3,
  FileText,
  UserCheck,
}

interface CoreFeaturesProps {
  items?: CoreFeatureItem[]
  heading?: SectionHeadingConfig
}

export default function CoreFeatures({
  items = CORE_FEATURES,
  heading = CORE_FEATURES_HEADING,
}: CoreFeaturesProps) {
  return (
    <section id="features" className="section bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 40% at 50% 0%, rgba(0,255,136,0.10), transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <SectionHeading {...heading} accent="neon" />

        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {items.map((f, i) => {
            const Icon = ICONS[f.icon] ?? Sparkles
            return (
              <li
                key={f.title}
                className="glass-strong animate-fade-up group relative overflow-hidden rounded-2xl p-6"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {/* 顶部高光 */}
                <span className="beam absolute left-0 top-0 h-px w-full" />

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

                {/* 角标编号 */}
                <span className="absolute right-4 top-4 font-mono text-xs text-white/20">
                  0{i + 1}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
