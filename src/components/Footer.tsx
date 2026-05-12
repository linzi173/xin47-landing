import Logo from './Logo'
import { BRAND } from '@/config/brand'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-950 px-5 py-10 text-sm text-white/45 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <span className="text-xs">{BRAND.tagline}</span>
        </div>
        <div className="text-xs">
          © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
