/**
 * PC 端官网内容仓储（Content Store）
 *
 * 设计目标：数据与视图分离
 * - 单一可信源（Single Source of Truth）：localStorage 中的 JSON
 * - 实时同步：同一 tab 通过自定义事件、跨 tab 通过 storage 事件
 * - 默认兜底：未配置时直接渲染 DEFAULT_CONTENT
 *
 * 与组件层的契约：
 *   - 读：useContent() → 自动订阅更新
 *   - 写：saveContent(next) → 触发所有订阅者重新渲染
 */

// =====================================================================
// 类型
// =====================================================================

export interface SiteCTA {
  label: string
  href: string
}

export interface SiteContent {
  brand: {
    name: string
    logoMark: string
    tagline: string
  }
  nav: Array<{ label: string; href: string }>
  hero: {
    badge: string
    titlePrefix: string
    titleHighlight: string
    titleSuffix?: string
    subtitle: string
    primaryCta: SiteCTA
    secondaryCta: SiteCTA
    stats: Array<{ value: string; label: string }>
  }
  features: {
    eyebrow: string
    titlePrefix: string
    titleHighlight: string
    desc?: string
    items: Array<{
      icon: 'Bolt' | 'Database' | 'Shield' | 'Sparkles' | 'Workflow' | 'Globe'
      title: string
      desc: string
      tag: string
    }>
  }
  cases: {
    eyebrow: string
    titlePrefix: string
    titleHighlight: string
    desc?: string
    items: Array<{
      logoMark: string
      name: string
      industry: string
      quote: string
      metric: string
      metricLabel: string
    }>
  }
  footer: {
    columns: Array<{
      title: string
      links: Array<{ label: string; href: string }>
    }>
    copyright: string
  }
}

// =====================================================================
// 默认内容（兜底 + 首次加载示例）
// =====================================================================

export const DEFAULT_CONTENT: SiteContent = {
  brand: {
    name: '智链 AI',
    logoMark: 'ZL',
    tagline: 'AI 驱动的下一代智能化解决方案',
  },
  nav: [
    { label: '产品', href: '#features' },
    { label: '案例', href: '#cases' },
    { label: '运营版', href: '/ops' },
    { label: '移动版', href: '/' },
  ],
  hero: {
    badge: '🚀 全新 4.7 版本 · 企业级 AI 平台',
    titlePrefix: '让 AI ',
    titleHighlight: '真正长进业务',
    titleSuffix: '里',
    subtitle:
      '从数据接入、模型部署到业务集成，10 倍效率交付企业级 AI 应用。已服务 500+ 企业客户，沉淀 30+ 行业场景。',
    primaryCta: { label: '免费试用', href: '#contact' },
    secondaryCta: { label: '预约演示', href: '#contact' },
    stats: [
      { value: '500+', label: '企业客户' },
      { value: '30+', label: '行业场景' },
      { value: '99.9%', label: 'SLA' },
      { value: '10×', label: '交付效率' },
    ],
  },
  features: {
    eyebrow: 'CORE CAPABILITIES',
    titlePrefix: '从数据到决策，',
    titleHighlight: '端到端一站式',
    desc: '6 大核心模块，覆盖企业 AI 化升级全链路',
    items: [
      {
        icon: 'Database',
        title: '智能数据中台',
        desc: '统一接入、清洗、建模，沉淀企业核心数据资产。',
        tag: '数据底座',
      },
      {
        icon: 'Workflow',
        title: '可视化工作流',
        desc: '拖拽编排 AI 任务，触发到执行无需写代码。',
        tag: '效率引擎',
      },
      {
        icon: 'Sparkles',
        title: 'AI 决策助手',
        desc: '行业大模型 + RAG，秒级生成分析建议。',
        tag: '智能大脑',
      },
      {
        icon: 'Bolt',
        title: '低延迟推理',
        desc: '云边端协同部署，P99 延迟 <200ms。',
        tag: '性能',
      },
      {
        icon: 'Shield',
        title: '企业级安全',
        desc: '私有化部署 / 数据加密 / 权限隔离，等保三级。',
        tag: '合规',
      },
      {
        icon: 'Globe',
        title: '生态开放',
        desc: '100+ 数据源 / 50+ 业务系统开箱即用。',
        tag: '集成',
      },
    ],
  },
  cases: {
    eyebrow: 'CUSTOMER STORIES',
    titlePrefix: '已服务 ',
    titleHighlight: '500+',
    desc: '从零售、制造到金融、政企，看真实客户如何把 AI 用起来',
    items: [
      {
        logoMark: '伊',
        name: '某头部乳企',
        industry: '快消零售',
        quote: 'AI 选品 + 智能补货上线 3 个月，仓储周转率提升 42%。',
        metric: '+42%',
        metricLabel: '周转率',
      },
      {
        logoMark: '中',
        name: '某股份制银行',
        industry: '金融',
        quote: '智能客服替代 60% 重复咨询，单日峰值处理 80 万会话。',
        metric: '60%',
        metricLabel: '自动应答',
      },
      {
        logoMark: '美',
        name: '某 3C 制造商',
        industry: '智能制造',
        quote: '视觉质检模型上线后，漏检率从 2.1% 降到 0.18%。',
        metric: '-91%',
        metricLabel: '漏检率',
      },
    ],
  },
  footer: {
    columns: [
      {
        title: '产品',
        links: [
          { label: '数据中台', href: '#features' },
          { label: '工作流', href: '#features' },
          { label: 'AI 助手', href: '#features' },
        ],
      },
      {
        title: '资源',
        links: [
          { label: '客户案例', href: '#cases' },
          { label: '帮助文档', href: '#' },
          { label: 'API 参考', href: '#' },
        ],
      },
      {
        title: '关于',
        links: [
          { label: '团队', href: '#' },
          { label: '联系我们', href: '#contact' },
          { label: '加入我们', href: '#' },
        ],
      },
    ],
    copyright: '© 智链 AI · All rights reserved.',
  },
}

// =====================================================================
// 存取层
// =====================================================================

const STORAGE_KEY = 'site_content_v1'
const UPDATE_EVENT = 'site:content-updated'

function safeGetStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** 深度合并：localStorage 内容可能是旧 schema，缺字段时回填 DEFAULT */
function mergeDeep<T>(target: T, patch: unknown): T {
  if (
    typeof target !== 'object' ||
    target === null ||
    typeof patch !== 'object' ||
    patch === null ||
    Array.isArray(target) ||
    Array.isArray(patch)
  ) {
    // 数组 / 标量：以 patch 为准（若类型一致），否则保留 target
    if (Array.isArray(target) && Array.isArray(patch)) return patch as T
    return (patch === undefined ? target : (patch as T)) as T
  }
  const result: Record<string, unknown> = { ...(target as Record<string, unknown>) }
  for (const key of Object.keys(patch as Record<string, unknown>)) {
    const t = (target as Record<string, unknown>)[key]
    const p = (patch as Record<string, unknown>)[key]
    result[key] = mergeDeep(t as never, p as never)
  }
  return result as T
}

let cache: SiteContent | null = null

/** 读取内容（带缓存）；首次未配置 → DEFAULT */
export function loadContent(): SiteContent {
  if (cache) return cache
  const storage = safeGetStorage()
  if (!storage) {
    cache = DEFAULT_CONTENT
    return cache
  }
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) {
      cache = DEFAULT_CONTENT
      return cache
    }
    const parsed = JSON.parse(raw) as unknown
    cache = mergeDeep(DEFAULT_CONTENT, parsed)
    return cache
  } catch {
    cache = DEFAULT_CONTENT
    return cache
  }
}

/** 保存内容 → 写入 localStorage 并通知所有订阅者 */
export function saveContent(next: SiteContent): void {
  cache = next
  const storage = safeGetStorage()
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* quota / privacy mode 等异常静默 */
    }
  }
  // 同 tab 通知
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT))
  }
}

/** 重置为默认内容 */
export function resetContent(): SiteContent {
  cache = null
  const storage = safeGetStorage()
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT))
  }
  return loadContent()
}

/**
 * 订阅内容更新（同 tab 自定义事件 + 跨 tab storage 事件）
 * 返回取消订阅函数。
 */
export function subscribeContent(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}

  const onCustom = () => {
    cache = null // 失效缓存，下次 loadContent 重新读
    callback()
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cache = null
      callback()
    }
  }
  window.addEventListener(UPDATE_EVENT, onCustom)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(UPDATE_EVENT, onCustom)
    window.removeEventListener('storage', onStorage)
  }
}

/** 给开发 / 调试用：导出当前快照 */
export function exportContent(): string {
  return JSON.stringify(loadContent(), null, 2)
}
