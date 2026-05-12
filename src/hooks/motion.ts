/**
 * 动画相关 Hooks 集合
 *
 * - usePrefersReducedMotion：检测系统「减少动效」偏好
 * - useInView：元素进入视口检测
 * - useReveal：滚动淡入上移（直接附 ref，自动处理）
 * - useParallax：鼠标视差跟随（含倾斜与位移，移动端自动跳过）
 * - useCountUp：数字平滑滚动到目标值（视口触发可选）
 */
import { useEffect, useRef, useState, type RefObject } from 'react'

/* ============================================================
   prefers-reduced-motion
   ============================================================ */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = () => setReduced(mq.matches)
    mq.addEventListener?.('change', handler)
    return () => mq.removeEventListener?.('change', handler)
  }, [])

  return reduced
}

/* ============================================================
   useInView：通用进视口检测
   ============================================================ */
export function useInView<T extends HTMLElement = HTMLElement>(options?: {
  threshold?: number | number[]
  rootMargin?: string
  /** 默认 true：进入一次后停止观察 */
  once?: boolean
}) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const once = options?.once !== false
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            if (once) io.unobserve(el)
          } else if (!once) {
            setInView(false)
          }
        }
      },
      {
        threshold: options?.threshold ?? 0.15,
        rootMargin: options?.rootMargin ?? '0px 0px -10% 0px',
      },
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { ref, inView }
}

/* ============================================================
   useReveal：滚动淡入上移
   - 自动给元素打 data-reveal="out|in"
   - 可设置 delay（毫秒）做错峰
   ============================================================ */
export function useReveal<T extends HTMLElement = HTMLElement>(options?: {
  delay?: number
  rootMargin?: string
  threshold?: number
  /** 默认 true：进入一次即定格 */
  once?: boolean
}) {
  const ref = useRef<T | null>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.setAttribute('data-reveal', 'in')
      return
    }
    if (typeof IntersectionObserver === 'undefined') {
      el.setAttribute('data-reveal', 'in')
      return
    }
    el.setAttribute('data-reveal', 'out')
    if (options?.delay) {
      el.style.setProperty('--reveal-delay', `${options.delay}ms`)
    }
    const once = options?.once !== false
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.setAttribute('data-reveal', 'in')
            if (once) io.unobserve(el)
          } else if (!once) {
            el.setAttribute('data-reveal', 'out')
          }
        }
      },
      {
        threshold: options?.threshold ?? 0.15,
        rootMargin: options?.rootMargin ?? '0px 0px -10% 0px',
      },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [options?.delay, options?.rootMargin, options?.threshold, options?.once, reduced])

  return ref
}

/* ============================================================
   useParallax：鼠标视差跟随（容器范围内）
   - strength: 平移像素强度（默认 14）
   - tilt:    倾斜角度上限（默认 8deg）
   - 移动端 / 触屏自动跳过
   ============================================================ */
export function useParallax<T extends HTMLElement = HTMLElement>(options?: {
  strength?: number
  tilt?: number
  /** 选择性传入感应区域 ref，若不传则使用容器自身 */
  hostRef?: RefObject<HTMLElement>
}) {
  const ref = useRef<T | null>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) return
    if (typeof window === 'undefined') return
    if (window.matchMedia?.('(hover: none)').matches) return

    const host = options?.hostRef?.current ?? el
    const strength = options?.strength ?? 14
    const tilt = options?.tilt ?? 8
    let raf = 0

    const handleMove = (ev: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (ev.clientX - cx) / (rect.width / 2)
      const dy = (ev.clientY - cy) / (rect.height / 2)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const tx = Math.max(-1, Math.min(1, dx)) * strength
        const ty = Math.max(-1, Math.min(1, dy)) * strength
        const rx = Math.max(-1, Math.min(1, dy)) * -tilt
        const ry = Math.max(-1, Math.min(1, dx)) * tilt
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`
        el.style.setProperty('--px', dx.toFixed(3))
        el.style.setProperty('--py', dy.toFixed(3))
      })
    }
    const handleLeave = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.transform = ''
        el.style.setProperty('--px', '0')
        el.style.setProperty('--py', '0')
      })
    }

    host.addEventListener('pointermove', handleMove as EventListener, {
      passive: true,
    })
    host.addEventListener('pointerleave', handleLeave as EventListener)
    return () => {
      host.removeEventListener('pointermove', handleMove as EventListener)
      host.removeEventListener('pointerleave', handleLeave as EventListener)
      cancelAnimationFrame(raf)
    }
  }, [options?.strength, options?.tilt, options?.hostRef, reduced])

  return ref
}

/* ============================================================
   useCountUp：数字平滑增长
   - target  目标值（数字）
   - active  是否启动（搭配 useInView 使用）
   ============================================================ */
export function useCountUp(
  target: number,
  options?: {
    duration?: number
    start?: number
    delay?: number
    /** 控制是否开始动画。常配合 useInView({ once: true }) 的 inView 使用 */
    active?: boolean
  },
): number {
  const start = options?.start ?? 0
  const duration = options?.duration ?? 1400
  const delay = options?.delay ?? 0
  const active = options?.active ?? true
  const reduced = usePrefersReducedMotion()

  const [value, setValue] = useState<number>(reduced || !active ? target : start)

  useEffect(() => {
    if (!active) return
    if (reduced) {
      setValue(target)
      return
    }
    let raf = 0
    let t0 = 0
    const tick = (t: number) => {
      if (!t0) t0 = t
      const p = Math.min(1, (t - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(start + (target - start) * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick)
    }, delay)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [target, duration, delay, active, start, reduced])

  return value
}

/* ============================================================
   formatNumberWithSuffix：把 "+500" / "99.9%" / "3.2x" 拆成 prefix/num/suffix
   方便 useCountUp 输出渲染时复原
   ============================================================ */
export function parseDisplayNumber(input: string): {
  prefix: string
  number: number
  suffix: string
  fractionDigits: number
} {
  const match = input.match(/^([^\d.-]*)(-?\d+(?:\.\d+)?)(.*)$/)
  if (!match) {
    return { prefix: '', number: 0, suffix: input, fractionDigits: 0 }
  }
  const [, prefix, num, suffix] = match
  const dot = num.indexOf('.')
  const fractionDigits = dot >= 0 ? num.length - dot - 1 : 0
  return {
    prefix: prefix ?? '',
    number: Number(num),
    suffix: suffix ?? '',
    fractionDigits,
  }
}
