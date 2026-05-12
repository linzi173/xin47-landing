import { Fragment } from 'react'
import type { SectionHeading as SectionHeadingConfig } from '@/config/brand'

interface Props extends SectionHeadingConfig {
  /** eyebrow 颜色：cyan（默认） / neon */
  accent?: 'cyan' | 'neon'
}

/**
 * 通用段落标题：由 brand.ts 的 SectionHeading 配置渲染
 * - titlePrefix 中的 \n 会渲染为换行
 * - titleHighlight 渲染为荧光绿→青蓝渐变
 * - titleSuffix 紧跟在高亮之后（同一行）
 */
export default function SectionHeading({
  eyebrow,
  titlePrefix,
  titleHighlight,
  titleSuffix,
  desc,
  accent = 'cyan',
}: Props) {
  const lineCls = accent === 'neon' ? 'bg-neon-500/60' : 'bg-cyan2-500/60'
  const eyebrowCls = accent === 'neon' ? 'text-neon-500' : 'text-cyan2-400'

  const lines = titlePrefix.split('\n')

  return (
    <div className="text-center">
      <div
        className={`mb-3 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] ${eyebrowCls}`}
      >
        <span className={`h-px w-6 ${lineCls}`} />
        {eyebrow}
        <span className={`h-px w-6 ${lineCls}`} />
      </div>
      <h2 className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl">
        {lines.map((line, i) => (
          <Fragment key={i}>
            {line}
            {i < lines.length - 1 && <br />}
          </Fragment>
        ))}
        <span className="text-gradient-neon">{titleHighlight}</span>
        {titleSuffix}
      </h2>
      {desc && (
        <p className="mt-3 text-sm text-white/60 sm:text-base">{desc}</p>
      )}
    </div>
  )
}
