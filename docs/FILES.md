# 文件清单

> 按模块分组，逐个文件给出用途说明，方便定位代码。

## 根目录

| 文件 | 用途 |
| --- | --- |
| `package.json` | npm 脚本与依赖；scripts 区集中了 dev/build/preview/lint/deploy 等命令 |
| `vite.config.ts` | Vite 配置；通过 `BASE_PATH` 环境变量支持 GitHub Pages 子路径 |
| `tailwind.config.js` | Tailwind 主题扩展：色板（neon / cyan2 / ink）、断点、动画 keyframes |
| `postcss.config.js` | Tailwind + Autoprefixer 接入 |
| `tsconfig.json` / `tsconfig.node.json` | TypeScript 编译配置；`paths` 配置 `@/` 别名 |
| `index.html` | 单页应用入口 HTML |
| `.env.example` | 全部环境变量占位文档；复制为 `.env.local` 使用 |
| `.gitignore` | 忽略 `node_modules/ dist/ .env.local` 等 |
| `README.md` | 项目总览，按 12 步建设顺序记录 |

## docs/ — 文档

| 文件 | 用途 |
| --- | --- |
| `QUICKSTART.md` | 5 分钟跑通；克隆 → install → dev → build → deploy |
| `CONFIGURATION.md` | 全部可配置项分类详解（Supabase / 运营人员链接 / COS / 公司信息 / 域名 / 追踪） |
| `PROJECT_SUMMARY.md` | 项目定位 / 技术栈 / 模块边界 / 关键决策 / 后续路线 |
| `FILES.md` | 本文档；按模块的文件清单 |

## scripts/ — 部署脚本

| 文件 | 用途 |
| --- | --- |
| `_log.mjs` | 零依赖 ANSI 彩色日志：banner / step / success / progress 等 |
| `deploy-cos.mjs` | 腾讯云 COS 上传；递归扫描、并发 6、智能缓存、动态加载 SDK |
| `deploy.mjs` | 一键入口：依赖检查 → build → 部署 |
| `README.md` | 部署脚本使用说明 |

## .github/workflows/ — CI/CD

| 文件 | 用途 |
| --- | --- |
| `deploy-pages.yml` | push main → 构建 → 发布到 GitHub Pages |
| `deploy-cos.yml` | push main → 构建 → 上传到腾讯云 COS |

## supabase/ — 后端

| 文件 | 用途 |
| --- | --- |
| `migrations/20260511_button_click_tracking.sql` | 建表 `button_click` + 索引 + RLS 策略 |
| `README.md` | 数据库 schema 说明与 RLS 设计理由 |

## src/ — 前端源码

### src/ 顶层

| 文件 | 用途 |
| --- | --- |
| `main.tsx` | 入口：先执行域名跳转 → 初始化追踪 → 渲染 React |
| `App.tsx` | 顶层路由：5 个页面映射 |
| `index.css` | 全局样式入口；引入 Tailwind 三大指令、4 个 css 模块 |
| `vite-env.d.ts` | 环境变量类型声明 |

### src/config/ — 配置中心

| 文件 | 用途 |
| --- | --- |
| `brand.ts` | 集中化配置：`BRAND / HERO / PAIN_POINTS / CORE_FEATURES / OPS_HERO / OPS_PAIN_POINTS / OPS_CORE_FEATURES / CONTACTS / COMPANY / OPS_LINKS / SITE_META` |

### src/lib/ — 跨页面工具

| 文件 | 用途 |
| --- | --- |
| `supabase.ts` | 创建 Supabase client；未配置时 `supabase = null` 不崩溃 |
| `tracker.ts` | 行为追踪 SDK：自动捕获点击 / `track()` 手动埋点 / UTM 首次触达持久化 |
| `ua.ts` | UA 解析、visitor_id / session_id 生成、referrer 解析 |
| `domainRouter.ts` | 域名跳转：开发环境 / 保留路径不跳；移动 / PC 域名分发 |
| `dashboardData.ts` | Dashboard 取数 + Supabase Realtime 订阅封装 |

### src/hooks/ — 自定义 Hook

| 文件 | 用途 |
| --- | --- |
| `motion.ts` | `useInView / useReveal / useParallax / useCountUp / usePrefersReducedMotion / parseDisplayNumber` |

### src/store/ — 状态管理

| 文件 | 用途 |
| --- | --- |
| `content.ts` | PC 站内容默认值 + localStorage 持久化 + 订阅广播 |
| `useContent.ts` | `useSyncExternalStore` 适配的 React Hook |

### src/styles/ — 设计系统

| 文件 | 用途 |
| --- | --- |
| `design-tokens.css` | CSS 变量：颜色、字号、间距、阴影、过渡曲线 |
| `components.css` | 通用组件类：`.glass / .glass-strong / .beam / .bg-grid / .bg-aurora` |
| `utilities.css` | 工具类：`.text-balance / .text-gradient-neon / .press / .section` |
| `animations.css` | 动画系统：`[data-reveal] / .text-gradient-flow / .pulse-glow / .parallax-* / .hover-lift / .floating` |

### src/components/ — UI 组件

#### 移动端共用

| 文件 | 用途 |
| --- | --- |
| `Logo.tsx` | 品牌 Logo + 文字标 |
| `SectionHeading.tsx` | 通用段落标题（eyebrow + 主标 + 渐变高亮 + 副标） |
| `Hero.tsx` | 移动端 Hero（接收 brand / heading / ctaA / ctaB 等 props） |
| `PainPoints.tsx` | 痛点卡片列表（接收 PainPointItem[]） |
| `CoreFeatures.tsx` | 核心功能卡片（接收 CoreFeatureItem[]） |
| `ContactBar.tsx` | 底部固定联系条（电话 + 微信） |
| `Footer.tsx` | 移动端 Footer |
| `RippleButton.tsx` | 水波纹按钮 |

#### motion/ — 动画包装

| 文件 | 用途 |
| --- | --- |
| `Reveal.tsx` | 进视口淡入上移容器（`as=` 可换标签，透传任意属性） |
| `CountUp.tsx` | 数字滚动展示（自动识别 `+` `%` 前后缀） |

#### pc/ — PC 官网

| 文件 | 用途 |
| --- | --- |
| `NavBar.tsx` | 顶部毛玻璃导航 |
| `PCHero.tsx` | PC Hero：标题渐变流动 + 主按钮脉冲 + 数字滚动 + 鼠标视差 + 漂浮 chip |
| `PCFeatures.tsx` | 6 张功能卡片（错峰 Reveal + hover-lift） |
| `PCCases.tsx` | 案例展示（CountUp metric + Reveal） |
| `PCFooter.tsx` | PC Footer（品牌 + 链接 + 公司信息 + 备案） |

#### dashboard/

| 文件 | 用途 |
| --- | --- |
| `Charts.tsx` | 柱状图 / 饼图 / 实时事件列表（纯 SVG，零依赖） |

### src/pages/ — 路由页面

| 文件 | 路径 | 用途 |
| --- | --- | --- |
| `ConsumerLanding.tsx` | `/` | 移动端落地页（消费者 / 决策者） |
| `OpsLanding.tsx` | `/ops` | 移动端落地页（运营人员） |
| `PCSite.tsx` | `/site` | PC 官网；通过 useContent() 订阅后台编辑 |
| `AdminConsole.tsx` | `/admin` | 内容编辑后台；写入 localStorage 立即同步 |
| `Dashboard.tsx` | `/dashboard` | 行为数据看板；Supabase Realtime 订阅 |

## 静态资源约定

| 路径 | 用途 |
| --- | --- |
| `public/og.png` | 社交分享卡片（1200x630），未提供则用 `VITE_SITE_OG_IMAGE` 远程地址 |
| `public/favicon.svg` | 浏览器 tab 图标 |
| `dist/` | 构建产物（git 忽略） |

## 临时 / 可清理文件

| 文件 | 处置建议 |
| --- | --- |
| `src/components/motion/Reveal.tsx.tmp` | 历史占位，可直接删除（仅 2 字节） |

## 按用途反查

> 我想改 / 找 …… → 看这个文件

| 需求 | 文件 |
| --- | --- |
| 改品牌名 / Logo 字标 | `src/config/brand.ts` `BRAND` |
| 改 Hero 标题 / 副标 / CTA 文案（移动端） | `src/config/brand.ts` `HERO` / `OPS_HERO` |
| 改 PC 站内容 | `/admin` 后台；或 `src/store/content.ts` 默认值 |
| 改主色板 / 字号 / 间距 | `tailwind.config.js` + `src/styles/design-tokens.css` |
| 改某个按钮的追踪事件名 | 该组件 `data-track-name` 属性 |
| 加一个动画效果 | `src/hooks/motion.ts` + `src/styles/animations.css` |
| 改部署目标 Bucket | `.env.local` 的 `COS_*` |
| 改域名分发规则 | `.env.local` 的 `VITE_PC_DOMAINS / VITE_MOBILE_DOMAINS` |
| 加一张表 / 改 RLS | `supabase/migrations/` 新增迁移 |
| 加一个新路由 | `src/App.tsx` 注册；`src/pages/` 新增页面 |
