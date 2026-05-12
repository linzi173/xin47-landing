import {
  Boxes,
  Brain,
  Gauge,
  Layers,
  Megaphone,
  Users,
  type LucideIcon,
} from 'lucide-react'
import {
  PAIN_POINTS,
  PAIN_POINTS_HEADING,
  type PainPointItem,
  type SectionHeading as SectionHeadingConfig,
} from '@/config/brand'
import SectionHeading from './SectionHeading'

const ICONS: Record<PainPointItem['icon'], LucideIcon> = {
  Boxes,
  Brain,
  Gauge,
  Layers,
  Megaphone,
  Users,
}

interface PainPointsProps {
  items?: PainPointItem[]
  heading?: SectionHeadingConfig
}

export default function PainPoints({
  items = PAIN_POINTS,
  heading = PAIN_POINTS_HEADING,
}: PainPointsProps) {
  return (
    <section id="pain-points" className="section bg-aurora bg-ink-900">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative z-10 mx-auto max-w-3xl">
        <SectionHeading {...heading} accent="cyan" />

        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {items.map((p, i) => {
            const Icon = ICONS[p.icon] ?? Boxes
            const isCyan = p.accent === 'cyan'
            return (
              <li
                key={p.title}
                className="glass animate-fade-up group relative overflow-hidden rounded-2xl p-5"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {/* 角标 */}
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
                  <Icon
                    size={22}
                    className={isCyan ? 'text-cyan2-400' : 'text-neon-500'}
                  />
                </div>
                <h3 className="text-base font-semibold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  {p.desc}
                </p>

                {/* 流光底边 */}
                <span className="beam absolute bottom-0 left-0 h-px w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
