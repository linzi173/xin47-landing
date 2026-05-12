import { useContent } from '@/store/useContent'

export default function PCFooter() {
  const { brand, footer } = useContent()

  return (
    <footer
      id="contact"
      className="relative border-t border-white/10 bg-ink-950 py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          {/* 品牌 */}
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="grid h-9 w-9 place-items-center rounded-xl text-sm font-bold text-ink-950"
                style={{
                  background:
                    'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
                }}
              >
                {brand.logoMark}
              </span>
              <span className="text-base font-semibold tracking-tight text-white">
                {brand.name}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
              {brand.tagline}
            </p>
          </div>

          {/* 链接列 */}
          {footer.columns.map((col) => (
            <div key={col.title}>
              <div className="text-xs font-semibold tracking-wider text-white/85">
                {col.title}
              </div>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-sm text-white/55 transition hover:text-white"
                      data-track-name={`pc_footer_${l.label}`}
                      data-track-type="footer_link"
                      data-track-target={l.href}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center">
          <span>{footer.copyright}</span>
          <span>
            <a
              href="/admin"
              className="transition hover:text-white"
              data-track-name="pc_footer_admin"
              data-track-type="footer_link"
            >
              内容管理
            </a>
            <span className="mx-2 text-white/20">·</span>
            <a
              href="/"
              className="transition hover:text-white"
              data-track-name="pc_footer_mobile"
              data-track-type="footer_link"
            >
              移动版
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
