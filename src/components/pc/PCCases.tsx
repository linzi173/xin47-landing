import { Quote } from 'lucide-react'
import { useContent } from '@/store/useContent'
import { Reveal } from '@/components/motion/Reveal'
import { CountUp } from '@/components/motion/CountUp'

export default function PCCases() {
  const { cases } = useContent()

  return (
    <section id="cases" className="section bg-aurora bg-ink-900">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="text-center">
          <Reveal className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] text-cyan2-400">
            <span className="h-px w-6 bg-cyan2-500/60" />
            {cases.eyebrow}
            <span className="h-px w-6 bg-cyan2-500/60" />
          </Reveal>
          <Reveal
            as="h2"
            delay={80}
            className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl"
          >
            {cases.titlePrefix}
            <span className="text-gradient-flow">{cases.titleHighlight}</span>
            <span className="ml-2">企业客户的真实选择</span>
          </Reveal>
          {cases.desc && (
            <Reveal
              as="p"
              delay={160}
              className="mx-auto mt-4 max-w-2xl text-sm text-white/60 sm:text-base"
            >
              {cases.desc}
            </Reveal>
          )}
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {cases.items.map((c, i) => (
            <Reveal
              as="li"
              key={c.name}
              delay={i * 100}
              className="glass hover-lift group relative flex flex-col overflow-hidden rounded-2xl p-6 lg:p-7"
              data-track-name={`pc_case_${c.name}`}
              data-track-type="case_card"
            >
              {/* logo + name */}
              <div className="flex items-center gap-3">
                <span
                  className="grid h-12 w-12 place-items-center rounded-xl text-lg font-bold text-ink-950"
                  style={{
                    background:
                      'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
                  }}
                >
                  {c.logoMark}
                </span>
                <div>
                  <div className="text-base font-semibold text-white">
                    {c.name}
                  </div>
                  <div className="text-xs text-white/50">{c.industry}</div>
                </div>
              </div>

              {/* quote */}
              <div className="relative mt-5 flex-1">
                <Quote
                  size={20}
                  className="absolute -left-1 -top-1 text-neon-500/30"
                />
                <p className="pl-6 text-sm leading-relaxed text-white/75">
                  {c.quote}
                </p>
              </div>

              {/* metric */}
              <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-5">
                <div>
                  <div className="text-3xl font-extrabold">
                    <CountUp
                      value={c.metric}
                      duration={1600}
                      delay={i * 100 + 200}
                      className="text-gradient-neon"
                    />
                  </div>
                  <div className="mt-1 text-xs text-white/55">
                    {c.metricLabel}
                  </div>
                </div>
                <span className="rounded-full border border-cyan2-500/30 px-2.5 py-0.5 text-[10px] font-medium text-cyan2-400">
                  CASE 0{i + 1}
                </span>
              </div>

              <span className="beam absolute bottom-0 left-0 h-px w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
