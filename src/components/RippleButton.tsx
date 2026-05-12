import { useCallback, type ButtonHTMLAttributes, type ReactNode } from 'react'
import type { TrackPayload } from '@/lib/tracker'

type Variant = 'primary' | 'secondary' | 'ghost' | 'cyan'

export interface RippleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'md' | 'lg'
  fullWidth?: boolean
  icon?: ReactNode
  /** 点击追踪信息（可选）。提供后会自动上报到 Supabase */
  track?: TrackPayload
  /** 跳转链接：若提供则按 a 行为处理（同时仍触发追踪） */
  href?: string
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-gradient-neon text-ink-950 font-semibold shadow-glow hover:shadow-glow-strong',
  secondary:
    'glass-strong text-white hover:bg-white/15',
  ghost:
    'bg-white/5 text-white border border-white/10 hover:bg-white/10',
  cyan:
    'bg-cyan2-500 text-ink-950 font-semibold shadow-glow-cyan hover:bg-cyan2-400',
}

const sizeStyles = {
  md: 'h-11 px-5 text-sm',
  lg: 'h-[3.25rem] px-6 text-base',
}

export default function RippleButton({
  variant = 'primary',
  size = 'lg',
  fullWidth,
  icon,
  track,
  href,
  className = '',
  children,
  onClick,
  ...rest
}: RippleButtonProps) {
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      // 1. 水波纹
      const btn = e.currentTarget
      const rect = btn.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height)
      const ripple = document.createElement('span')
      ripple.className = 'ripple'
      ripple.style.width = ripple.style.height = `${size}px`
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`
      btn.appendChild(ripple)
      ripple.addEventListener('animationend', () => ripple.remove())

      // 2. 业务回调（追踪由全局 SDK 通过 data-track-* 自动捕获）
      onClick?.(e)

      // 3. 跳转
      if (href && !e.defaultPrevented) {
        if (href.startsWith('#')) {
          document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
        } else if (href.startsWith('tel:') || href.startsWith('mailto:')) {
          window.location.href = href
        } else {
          window.open(href, '_blank', 'noopener,noreferrer')
        }
      }
    },
    [href, onClick],
  )

  // 通过 data-track-* 让全局 SDK 自动上报；href 兜底为 target_url
  const trackAttrs = track
    ? {
        'data-track-name': track.button_name,
        'data-track-type': track.button_type,
        'data-track-text': track.button_text,
        'data-track-target': track.target_url ?? href,
      }
    : undefined

  return (
    <button
      type="button"
      {...rest}
      {...trackAttrs}
      onClick={handleClick}
      className={[
        'ripple-btn press inline-flex items-center justify-center gap-2 rounded-full',
        'transition-all duration-200 active:translate-y-[1px]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-500/60',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="whitespace-nowrap">{children}</span>
    </button>
  )
}
