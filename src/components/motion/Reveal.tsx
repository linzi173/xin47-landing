/**
 * <Reveal>：进视口淡入上移包装组件
 *
 * 用法：
 *   <Reveal delay={120}>  ← 子元素会在进入视口时执行 fade-up 动画
 *     <div className="card">...</div>
 *   </Reveal>
 */
import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { useReveal } from '@/hooks/motion'

type RevealProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode
  /** 错峰延迟，毫秒 */
  delay?: number
  /** 进入阈值 0~1 */
  threshold?: number
  /** 仅触发一次（默认 true） */
  once?: boolean
  /** 容器根边距 */
  rootMargin?: string
  /** 渲染元素，默认 div */
  as?: ElementType
}

export function Reveal({
  children,
  delay,
  threshold,
  once,
  rootMargin,
  as: As = 'div',
  ...rest
}: RevealProps) {
  const ref = useReveal<HTMLElement>({ delay, threshold, once, rootMargin })
  return (
    <As ref={ref} {...rest}>
      {children}
    </As>
  )
}
