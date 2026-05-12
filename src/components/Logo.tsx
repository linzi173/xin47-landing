import { BRAND } from '@/config/brand'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}

const sizeMap = {
  sm: { box: 'w-8 h-8 text-sm', text: 'text-base', gap: 'gap-2' },
  md: { box: 'w-10 h-10 text-base', text: 'text-lg', gap: 'gap-2.5' },
  lg: { box: 'w-12 h-12 text-lg', text: 'text-xl', gap: 'gap-3' },
}

export default function Logo({ size = 'md', showText = true }: LogoProps) {
  const s = sizeMap[size]
  return (
    <div className={`flex items-center ${s.gap}`}>
      <div
        className={`relative grid place-items-center rounded-xl font-bold text-ink-950 ${s.box}`}
        style={{
          background: 'linear-gradient(135deg, #00ff88 0%, #00d4ff 100%)',
          boxShadow: '0 6px 24px rgba(0, 212, 255, 0.35)',
        }}
        aria-label="logo"
      >
        <span className="relative z-10 tracking-tight">{BRAND.logoMark}</span>
        <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/30" />
      </div>
      {showText && (
        <span className={`font-semibold tracking-tight ${s.text}`}>
          {BRAND.shortName}
          <span className="text-cyan2-400"> AI</span>
        </span>
      )}
    </div>
  )
}
