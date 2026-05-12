/**
 * 轻量 ANSI 彩色日志工具（零依赖）
 * 自动检测：
 *   - process.env.NO_COLOR / FORCE_COLOR
 *   - process.stdout.isTTY
 *   - GitHub Actions 终端（默认开启）
 */

const isTTY =
  process.stdout && typeof process.stdout.isTTY !== 'undefined'
    ? process.stdout.isTTY
    : false
const forceColor =
  process.env.FORCE_COLOR === '1' || process.env.GITHUB_ACTIONS === 'true'
const noColor = process.env.NO_COLOR === '1'
const colorEnabled = !noColor && (forceColor || isTTY)

const wrap = (open, close) => (s) =>
  colorEnabled ? `\x1b[${open}m${s}\x1b[${close}m` : String(s)

export const c = {
  reset: wrap(0, 0),
  bold: wrap(1, 22),
  dim: wrap(2, 22),
  red: wrap(31, 39),
  green: wrap(32, 39),
  yellow: wrap(33, 39),
  blue: wrap(34, 39),
  magenta: wrap(35, 39),
  cyan: wrap(36, 39),
  gray: wrap(90, 39),
  bgRed: wrap(41, 49),
  bgGreen: wrap(42, 49),
}

const ts = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return c.gray(
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
  )
}

export const log = {
  step: (text) => console.log(`${ts()} ${c.cyan('▶')} ${c.bold(text)}`),
  info: (text) => console.log(`${ts()} ${c.blue('ℹ')} ${text}`),
  success: (text) => console.log(`${ts()} ${c.green('✔')} ${text}`),
  warn: (text) => console.log(`${ts()} ${c.yellow('⚠')} ${text}`),
  error: (text) => console.error(`${ts()} ${c.red('✘')} ${text}`),
  divider: (label) => {
    const line = '─'.repeat(48)
    console.log(c.gray(label ? `── ${label} ${line}`.slice(0, 60) : line))
  },
  banner: (title) => {
    const bar = '═'.repeat(Math.max(8, title.length + 6))
    console.log(c.cyan(bar))
    console.log(c.cyan(`  ${c.bold(title)}`))
    console.log(c.cyan(bar))
  },
  /** 进度条样式：current/total */
  progress: (current, total, label = '') => {
    const width = 24
    const ratio = total > 0 ? current / total : 0
    const filled = Math.min(width, Math.round(ratio * width))
    const bar =
      c.green('█'.repeat(filled)) + c.gray('░'.repeat(width - filled))
    const pct = (ratio * 100).toFixed(1).padStart(5)
    process.stdout.write(
      `\r${ts()} ${bar} ${pct}%  ${c.dim(`${current}/${total}`)}  ${label}\x1b[K`,
    )
    if (current === total) process.stdout.write('\n')
  },
}

/**
 * 把 size 转成可读字符串
 */
export function fmtBytes(n) {
  if (!Number.isFinite(n)) return '?'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)}${units[i]}`
}

/**
 * 把毫秒数转成可读字符串
 */
export function fmtDuration(ms) {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`
  const m = Math.floor(ms / 60_000)
  const s = Math.round((ms % 60_000) / 1000)
  return `${m}m${s}s`
}
