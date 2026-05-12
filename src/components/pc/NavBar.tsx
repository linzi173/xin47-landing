import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useContent } from '@/store/useContent'

export default function NavBar() {
  const content = useContent()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={[
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled
          ? 'glass-strong border-b border-white/10 backdrop-blur-xl'
          : 'bg-transparent',
      ].join(' ')}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <a
          href="#hero"
          className="flex items-center gap-2.5"
          data-track-skip="true"
        >
          <span
            className="grid h-9 w-9 place-items-center rounded-xl text-sm font-bold text-ink-950"
            style={{
              background: 'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
              boxShadow: '0 4px 16px rgba(0,212,255,0.35)',
            }}
          >
            {content.brand.logoMark}
          </span>
          <span className="text-base font-semibold tracking-tight">
            {content.brand.name}
          </span>
        </a>

        {/* 桌面导航 */}
        <nav className="hidden items-center gap-8 md:flex">
          {content.nav.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm text-white/70 transition-colors hover:text-white"
              data-track-name={`pc_nav_${item.label}`}
              data-track-type="nav"
              data-track-target={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* 右侧 CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={content.hero.secondaryCta.href}
            className="rounded-full px-4 py-2 text-sm text-white/80 transition hover:text-white"
            data-track-name="pc_nav_secondary"
            data-track-type="cta"
          >
            {content.hero.secondaryCta.label}
          </a>
          <a
            href={content.hero.primaryCta.href}
            className="press inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-ink-950 shadow-glow"
            style={{
              background: 'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
            }}
            data-track-name="pc_nav_primary"
            data-track-type="cta"
          >
            {content.hero.primaryCta.label}
          </a>
        </div>

        {/* 移动端汉堡 */}
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-white/80 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="切换菜单"
          data-track-skip="true"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* 移动端下拉 */}
      {open && (
        <div className="glass-strong border-t border-white/10 px-5 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-1">
            {content.nav.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-white/80 hover:bg-white/5"
                data-track-name={`pc_mobile_nav_${item.label}`}
                data-track-type="nav"
              >
                {item.label}
              </a>
            ))}
            <a
              href={content.hero.primaryCta.href}
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-full py-2.5 text-sm font-semibold text-ink-950"
              style={{
                background: 'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
              }}
              data-track-name="pc_mobile_cta_primary"
              data-track-type="cta"
            >
              {content.hero.primaryCta.label}
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
