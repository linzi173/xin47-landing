/**
 * <CountUp>：数字滚动显示
 *
 * 用法：
 *   <CountUp value="+500" duration={1600} />        ← 自动识别 "+" 前缀
 *   <CountUp value="99.9%" />                         ← 自动保留小数与 % 后缀
 *   <CountUp value="3.2x" delay={200} />
 *
 * 内部：useInView 触发 → useCountUp 平滑插值 → 复原 prefix/suffix
 */
import { useInView, useCountUp, parseDisplayNumber } from '@/hooks/motion'

type CountUpProps = {
  /** 目标数字字符串，可含前缀/后缀，如 "+500"、"99.9%"、"3.2x" */
  value: string
  /** 动画时长 ms */
  duration?: number
  /** 起始延迟 ms */
  delay?: number
  /** 起始值，默认 0 */
  from?: number
  /** 容器额外 className */
  className?: string
}

export function CountUp({ value, duration, delay, from, className }: CountUpProps) {
  const { prefix, number, suffix, fractionDigits } = parseDisplayNumber(value)
  const { ref, inView } = useInView<HTMLSpanElement>({ once: true, threshold: 0.3 })
  const current = useCountUp(number, {
    duration,
    delay,
    start: from ?? 0,
    active: inView,
  })

  const display = fractionDigits > 0
    ? current.toFixed(fractionDigits)
    : Math.round(current).toLocaleString('en-US')

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  )
}
