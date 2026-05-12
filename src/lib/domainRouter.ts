/**
 * 域名跳转 Router
 * ============================================================
 * 启动时根据访问域名自动跳转到对应版本，逻辑：
 *   - PC 域名（默认匹配 pc./www./不带前缀的根域）→ 跳到 /site（PC 官网）
 *   - 移动域名（默认匹配 m./mobile./wap.）→ 保持 /（移动落地页）
 *   - 开发环境（localhost / 127.* / 私有网段 / *.local）→ 不做任何跳转
 *
 * 不会被跳转的页面：
 *   - 已在保留路径下（默认 /admin / /dashboard / /ops），运营、后台、数据使用者不受影响
 *   - 已经在目标路径下（避免反复重定向）
 *   - 当前会话已经跳过一次（用户手动从 /site 退回 / 后允许停留）
 *
 * 跳转方式：
 *   - 使用 location.replace() 保留 search / hash（含 UTM 参数）
 *   - 同步执行，必须在 React 渲染之前调用
 *
 * 用法：
 *   import { applyDomainRouting } from '@/lib/domainRouter'
 *   const redirected = applyDomainRouting()
 *   if (!redirected) ReactDOM.createRoot(...).render(<App />)
 */

export type DomainRoutingConfig = {
  /** PC 域名匹配（字符串精确匹配 / 正则匹配 / 函数自定义），默认 pc./www. + 根域 */
  pcHosts?: Array<string | RegExp>
  /** 移动域名匹配，默认 m./mobile./wap. */
  mobileHosts?: Array<string | RegExp>
  /** PC 站默认目标，默认 /site */
  pcTarget?: string
  /** 移动站默认目标，默认 / */
  mobileTarget?: string
  /** 不跳转的路径前缀（默认 /admin /dashboard /ops） */
  preservePaths?: string[]
  /** 完全关闭跳转（用于强制开发或紧急回滚） */
  disabled?: boolean
  /** 调试日志 */
  debug?: boolean
}

/* ================== 环境识别 ================== */

const DEV_HOST_PATTERNS: RegExp[] = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^\[::1\]$/,
  /^\[::ffff:127\./i,
  /^192\.168\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /\.local$/i,
  /\.localhost$/i,
  /\.test$/i,
  /\.example$/i,
]

function isDevHost(host: string): boolean {
  return DEV_HOST_PATTERNS.some((re) => re.test(host))
}

/* ================== 默认匹配规则 ================== */

const DEFAULT_PC_HOSTS: Array<string | RegExp> = [
  /^pc\./i,
  /^www\./i,
  /* 根域名（example.com / example.cn 等不带前缀的形式）*/
  /^[^.]+\.(com|cn|net|io|co|ai|app|me|xyz|top|site|online|tech)$/i,
]

const DEFAULT_MOBILE_HOSTS: Array<string | RegExp> = [
  /^m\./i,
  /^mobile\./i,
  /^wap\./i,
  /^h5\./i,
]

const DEFAULTS: Required<Omit<DomainRoutingConfig, 'debug'>> = {
  pcHosts: DEFAULT_PC_HOSTS,
  mobileHosts: DEFAULT_MOBILE_HOSTS,
  pcTarget: '/site',
  mobileTarget: '/',
  preservePaths: ['/admin', '/dashboard', '/ops'],
  disabled: false,
}

/* ================== 工具 ================== */

const SESSION_KEY = '__domain_router_done__'

function matchHost(host: string, rules: Array<string | RegExp>): boolean {
  const lower = host.toLowerCase()
  return rules.some((rule) => {
    if (typeof rule === 'string') return rule.toLowerCase() === lower
    return rule.test(host)
  })
}

function safeSessionGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}
function safeSessionSet(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

function readEnvHosts(varName: string): string[] {
  /* Vite 在浏览器侧通过 import.meta.env 暴露；空值容忍 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const env = (import.meta as any).env || {}
  const raw = env[varName]
  if (typeof raw !== 'string' || !raw.trim()) return []
  return raw
    .split(/[,\s]+/)
    .map((s: string) => s.trim())
    .filter(Boolean)
}

/* ================== 主入口 ================== */

/**
 * 执行域名跳转。返回 true 表示已经发起跳转（调用方应避免继续渲染 React）
 */
export function applyDomainRouting(
  userConfig: DomainRoutingConfig = {},
): boolean {
  if (typeof window === 'undefined') return false

  const cfg: Required<Omit<DomainRoutingConfig, 'debug'>> & {
    debug?: boolean
  } = {
    ...DEFAULTS,
    ...userConfig,
    pcHosts: [
      ...readEnvHosts('VITE_PC_DOMAINS'),
      ...(userConfig.pcHosts ?? DEFAULTS.pcHosts),
    ],
    mobileHosts: [
      ...readEnvHosts('VITE_MOBILE_DOMAINS'),
      ...(userConfig.mobileHosts ?? DEFAULTS.mobileHosts),
    ],
  }

  const log = (...args: unknown[]) => {
    if (cfg.debug) console.info('[domainRouter]', ...args)
  }

  if (cfg.disabled) {
    log('disabled, skip')
    return false
  }

  const host = window.location.hostname
  if (!host) return false

  /* 1. 开发环境直通 */
  if (isDevHost(host)) {
    log('dev host, no redirect:', host)
    return false
  }

  const pathname = window.location.pathname

  /* 2. 保留路径不跳（admin / dashboard / ops） */
  if (
    cfg.preservePaths.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    )
  ) {
    log('preserved path, no redirect:', pathname)
    return false
  }

  /* 3. 一次会话只跳一次 */
  if (safeSessionGet(SESSION_KEY) === '1') {
    log('already redirected this session')
    return false
  }

  /* 4. 命中规则计算目标 */
  let target: string | null = null
  if (matchHost(host, cfg.mobileHosts)) {
    if (pathname !== cfg.mobileTarget) target = cfg.mobileTarget
  } else if (matchHost(host, cfg.pcHosts)) {
    if (pathname !== cfg.pcTarget) target = cfg.pcTarget
  } else {
    log('host not matched, no redirect:', host)
    return false
  }

  if (!target) {
    log('already at target, no redirect')
    return false
  }

  /* 5. 标记并跳转，保留 search / hash */
  safeSessionSet(SESSION_KEY, '1')
  const url = target + window.location.search + window.location.hash
  log('redirecting to', url)
  window.location.replace(url)
  return true
}

/**
 * 调试用：返回当前会按什么规则跳转，但不真的跳。
 */
export function inspectDomainRouting(
  userConfig: DomainRoutingConfig = {},
): {
  host: string
  pathname: string
  isDev: boolean
  preserved: boolean
  matched: 'pc' | 'mobile' | null
  target: string | null
} {
  const host = typeof window !== 'undefined' ? window.location.hostname : ''
  const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
  const cfg = { ...DEFAULTS, ...userConfig }
  const pcHosts = [
    ...readEnvHosts('VITE_PC_DOMAINS'),
    ...(userConfig.pcHosts ?? cfg.pcHosts),
  ]
  const mobileHosts = [
    ...readEnvHosts('VITE_MOBILE_DOMAINS'),
    ...(userConfig.mobileHosts ?? cfg.mobileHosts),
  ]
  const isDev = isDevHost(host)
  const preserved = cfg.preservePaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  )
  let matched: 'pc' | 'mobile' | null = null
  let target: string | null = null
  if (!isDev && !preserved) {
    if (matchHost(host, mobileHosts)) {
      matched = 'mobile'
      target = pathname !== cfg.mobileTarget ? cfg.mobileTarget : null
    } else if (matchHost(host, pcHosts)) {
      matched = 'pc'
      target = pathname !== cfg.pcTarget ? cfg.pcTarget : null
    }
  }
  return { host, pathname, isDev, preserved, matched, target }
}
