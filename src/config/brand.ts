/**
 * 品牌与文案配置
 * 修改这里即可全站替换文案，无需改组件
 */
export const BRAND = {
  name: '智链 AI',
  shortName: '智链',
  logoMark: 'ZL', // 简易字标
  tagline: 'AI 驱动的下一代智能化解决方案',
  description: '深度融合 AI 与业务场景，从数据中台到智能决策，端到端落地。',
}

// ======================================================================
// 类型
// ======================================================================

export interface HeroContent {
  badge: string
  title1: string
  titleHighlight: string
  title2: string
  subtitle: string
  primaryCta: string
  secondaryCta: string
}

export interface PainPointItem {
  icon: 'Boxes' | 'Brain' | 'Gauge' | 'Layers' | 'Megaphone' | 'Users'
  title: string
  desc: string
  accent: 'neon' | 'cyan'
}

export interface CoreFeatureItem {
  icon:
    | 'Database'
    | 'Workflow'
    | 'Sparkles'
    | 'BarChart3'
    | 'FileText'
    | 'UserCheck'
  title: string
  desc: string
  tag: string
}

/** 段落标题配置：titlePrefix 可用 \n 表示换行；titleHighlight 渲染为渐变色 */
export interface SectionHeading {
  eyebrow: string
  titlePrefix: string
  titleHighlight: string
  titleSuffix?: string
  desc?: string
}

// ======================================================================
// 默认（消费者 / 决策者）—— 现有 / 路由 "/"
// ======================================================================

/** Hero 文案 */
export const HERO: HeroContent = {
  badge: '✨ 全新 4.7 版本上线',
  title1: '让 AI',
  titleHighlight: '真正长进业务',
  title2: '里',
  subtitle:
    '从数据接入、模型部署到业务集成，10 倍效率交付企业级 AI 应用，告别 PPT 智能。',
  primaryCta: '立即体验',
  secondaryCta: '观看演示',
}

export const PAIN_POINTS_HEADING: SectionHeading = {
  eyebrow: 'WHY ZHILIAN',
  titlePrefix: '90% 的企业 AI 项目，\n停在了',
  titleHighlight: '最后一公里',
  desc: '我们看到的 3 个真实痛点，也许你正在经历',
}

/** 痛点卡片 */
export const PAIN_POINTS: PainPointItem[] = [
  {
    icon: 'Boxes',
    title: '数据孤岛严重',
    desc: '业务系统各自割裂，数据散落多处，AI 训练与分析寸步难行。',
    accent: 'neon',
  },
  {
    icon: 'Gauge',
    title: '效率瓶颈难破',
    desc: '重复人工占据 60% 工时，团队疲于应付，难以聚焦核心增长。',
    accent: 'cyan',
  },
  {
    icon: 'Brain',
    title: '决策依赖经验',
    desc: '关键决策缺乏实时数据支撑，错失市场窗口，风险难以预判。',
    accent: 'neon',
  },
]

export const CORE_FEATURES_HEADING: SectionHeading = {
  eyebrow: 'CORE CAPABILITIES',
  titlePrefix: '三大核心能力，\n把 AI ',
  titleHighlight: '真正用起来',
}

/** 核心功能 */
export const CORE_FEATURES: CoreFeatureItem[] = [
  {
    icon: 'Database',
    title: '智能数据中台',
    desc: '统一数据接入、清洗与建模，沉淀企业核心数据资产。',
    tag: '数据底座',
  },
  {
    icon: 'Workflow',
    title: '全流程自动化',
    desc: '可视化编排 AI 工作流，从触发到执行无需写代码。',
    tag: '效率引擎',
  },
  {
    icon: 'Sparkles',
    title: 'AI 决策助手',
    desc: '内置行业大模型，秒级生成分析与决策建议，自动落地。',
    tag: '智能大脑',
  },
]

// ======================================================================
// 运营人员系统 —— 路由 "/ops"
// ======================================================================

export const OPS_HERO: HeroContent = {
  badge: '🚀 AI 运营助手 · 内测开放',
  title1: '把 80% 的',
  titleHighlight: '重复运营',
  title2: '丢给 AI',
  subtitle:
    '选题、文案、海报、报表、用户分层一站搞定。让运营人专注做更有创造力的事。',
  primaryCta: '免费试用',
  secondaryCta: '看真实案例',
}

export const OPS_PAIN_POINTS_HEADING: SectionHeading = {
  eyebrow: 'FOR OPERATIONS',
  titlePrefix: '运营每天都在',
  titleHighlight: '重复劳动',
  desc: '这 3 个场景，是不是天天都在发生',
}

export const OPS_PAIN_POINTS: PainPointItem[] = [
  {
    icon: 'Layers',
    title: '多平台数据靠手抠',
    desc: '公众号 / 视频号 / 小红书 / 抖音 / CRM / 客服，每天靠 Excel 拼报表。',
    accent: 'neon',
  },
  {
    icon: 'Megaphone',
    title: '内容生产卷不动',
    desc: '选题没思路、文案改十遍、配图找半天，3 条推送占满一整天。',
    accent: 'cyan',
  },
  {
    icon: 'Users',
    title: '用户运营全靠猜',
    desc: '不知道用户在哪个阶段，群发石沉大海，活动转化全凭运气。',
    accent: 'neon',
  },
]

export const OPS_CORE_FEATURES_HEADING: SectionHeading = {
  eyebrow: 'AI FOR OPS',
  titlePrefix: '一个工具，',
  titleHighlight: '顶你整个运营组',
}

export const OPS_CORE_FEATURES: CoreFeatureItem[] = [
  {
    icon: 'BarChart3',
    title: '一键多平台报表',
    desc: '跨 10+ 平台数据自动汇总，日报 / 周报 / 月报一键导出。',
    tag: '数据自动化',
  },
  {
    icon: 'FileText',
    title: 'AI 内容工厂',
    desc: '选题 → 文案 → 配图 → 排版，5 分钟产出可发布的内容。',
    tag: '内容引擎',
  },
  {
    icon: 'UserCheck',
    title: '智能用户分层',
    desc: '自动识别 RFM / 新增 / 流失，触达建议一键发到企微。',
    tag: '客户运营',
  },
]

// ======================================================================
// 联系方式
// ======================================================================

/** 联系方式（环境变量优先） */
export const CONTACTS = {
  phone: import.meta.env.VITE_CONTACT_PHONE || '400-000-0000',
  wechat: import.meta.env.VITE_CONTACT_WECHAT || 'YourWeChatID',
}

// ======================================================================
// 公司信息（用于 Footer / 备案展示 / 法务页脚）
// ======================================================================

/**
 * 公司主体与法务信息
 * - 所有字段都支持环境变量覆盖
 * - 不传则使用占位文案，便于本地预览
 */
export const COMPANY = {
  /** 对外品牌名（与 BRAND.name 可不同；如对外叫 智链 AI，主体为 智链科技） */
  brandName: BRAND.name,
  /** 法人主体（用于备案 / 合同 / 发票） */
  legalName: import.meta.env.VITE_COMPANY_LEGAL_NAME || '智链科技有限公司',
  /** 公司英文名（可选，用于国际站） */
  englishName: import.meta.env.VITE_COMPANY_ENGLISH_NAME || 'Zhilian Tech Inc.',
  /** 注册地址 */
  address:
    import.meta.env.VITE_COMPANY_ADDRESS ||
    '上海市浦东新区张江高科技园区博云路 2 号',
  /** 客服 / 商务邮箱 */
  email: import.meta.env.VITE_COMPANY_EMAIL || 'hello@example.com',
  /** ICP 备案号（如 沪ICP备12345678号-1） */
  icp: import.meta.env.VITE_COMPANY_ICP || '',
  /** 公安备案号（如 沪公网安备 31010602001234 号） */
  publicSecurity: import.meta.env.VITE_COMPANY_PUBLIC_SECURITY || '',
  /** 版权起始年份 */
  copyrightSince: Number(import.meta.env.VITE_COMPANY_COPYRIGHT_SINCE) || 2024,
  /** 官方主域名（用于 SEO / 邮件签名） */
  officialDomain: import.meta.env.VITE_COMPANY_DOMAIN || 'www.example.com',
}

// ======================================================================
// 运营人员对接链接（销售跟进 / 客户咨询 / 服务介绍）
// ======================================================================

/**
 * 运营人员对接入口
 * 所有字段都支持环境变量覆盖；填空字符串则前端可选择隐藏对应入口
 *
 * 典型用法（按重要性排序）：
 *   1. 销售企微外部联系人短链 → CTA "立即体验" / "预约演示" 直接跳
 *   2. 客户群活码 → "加入客户群" 按钮
 *   3. 在线咨询表单 → 邮件不便时的兜底
 *   4. 产品手册 PDF → 给法务 / 采购评估
 *   5. 产品演示视频 → "观看演示" 按钮
 */
export const OPS_LINKS = {
  /** 销售企微外部联系人（短链 / 二维码图片 URL 均可，前端会智能识别） */
  salesWework: import.meta.env.VITE_OPS_SALES_WEWORK || '',
  /** 销售企微二维码图片地址（移动端长按识别） */
  salesQrcode: import.meta.env.VITE_OPS_SALES_QRCODE || '',
  /** 客户群活码（永久有效，自动分流） */
  customerGroup: import.meta.env.VITE_OPS_CUSTOMER_GROUP || '',
  /** 在线咨询 / 表单收集（如金数据 / 腾讯问卷 / Tally） */
  consultForm: import.meta.env.VITE_OPS_CONSULT_FORM || '',
  /** 产品演示预约（如 Calendly / 飞书会议） */
  demoBooking: import.meta.env.VITE_OPS_DEMO_BOOKING || '',
  /** 产品演示视频（B站 / 视频号 / 自托管） */
  demoVideo: import.meta.env.VITE_OPS_DEMO_VIDEO || '',
  /** 产品手册 PDF 下载地址 */
  brochurePdf: import.meta.env.VITE_OPS_BROCHURE_PDF || '',
}

/**
 * 判断某条运营链接是否已配置（用于条件渲染 / 兜底文案）
 */
export function hasOpsLink(key: keyof typeof OPS_LINKS): boolean {
  return Boolean(OPS_LINKS[key])
}

// ======================================================================
// 站点元数据（SEO / OG / 浏览器 tab）
// ======================================================================

export const SITE_META = {
  /** 浏览器 tab 标题 */
  title: `${BRAND.name} · ${BRAND.tagline}`,
  /** meta description */
  description: BRAND.description,
  /** OG 图（社交分享卡片，建议 1200x630） */
  ogImage: import.meta.env.VITE_SITE_OG_IMAGE || '/og.png',
  /** 主题色（用于 PWA / 移动端浏览器顶栏） */
  themeColor: '#00ff88',
}
