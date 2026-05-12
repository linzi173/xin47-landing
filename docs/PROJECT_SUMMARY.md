# 项目总结

> 一份给新成员的「全景说明书」：项目想达成什么、靠什么达成、各模块边界在哪里。

## 1. 项目定位

**多端官网 + 内容管理 + 行为分析** 的一站式落地页系统。

| 目标用户 | 关心什么 | 对应路由 |
| --- | --- | --- |
| **消费者 / 决策者**（手机） | 30 秒决定要不要继续了解 | `/`（移动端落地页） |
| **运营人员**（手机） | 解决日常痛点的工具型功能 | `/ops` |
| **B 端客户**（电脑） | 看完整产品介绍、案例、报价、联系 | `/site`（PC 官网） |
| **市场 / 运营**（电脑） | 不写代码改文案、看转化数据 | `/admin`、`/dashboard` |

## 2. 能力矩阵（按 12 步建设顺序）

| # | 能力 | 状态 | 核心文件 |
| --- | --- | --- | --- |
| 1 | 设计系统 | ✅ | `tailwind.config.js`、`src/styles/*` |
| 2 | 移动端落地页（消费者 / 运营人员两套） | ✅ | `src/pages/ConsumerLanding.tsx`、`OpsLanding.tsx` |
| 3 | 行为追踪 SDK（自动 + 手动 + UTM） | ✅ | `src/lib/tracker.ts`、`ua.ts` |
| 4 | Supabase 接入（按钮点击表 + RLS + 实时） | ✅ | `supabase/migrations/`、`src/lib/supabase.ts` |
| 5 | 数据看板（实时订阅 + 图表） | ✅ | `src/pages/Dashboard.tsx`、`components/dashboard/Charts.tsx` |
| 6 | PC 官网（导航 / Hero / 功能 / 案例 / Footer） | ✅ | `src/components/pc/*`、`src/pages/PCSite.tsx` |
| 7 | 后台内容管理（实时同步 PC 站） | ✅ | `src/pages/AdminConsole.tsx`、`src/store/content.ts` |
| 8 | 响应式 + 设计系统统一 | ✅ | Tailwind 自定义断点 + tokens |
| 9 | 动画系统（Reveal / Parallax / CountUp / 流动渐变 / 脉冲） | ✅ | `src/hooks/motion.ts`、`src/components/motion/*` |
| 10 | 部署脚本（COS 一键 + GitHub Pages CI） | ✅ | `scripts/*`、`.github/workflows/*` |
| 11 | 域名跳转（按访问域名分发版本） | ✅ | `src/lib/domainRouter.ts` |
| 12 | 文档 + 配置中心 | ✅ | `docs/*`、`src/config/brand.ts` |

## 3. 技术栈

| 层 | 选型 | 理由 |
| --- | --- | --- |
| 框架 | **React 18 + Vite 5** | 启动快、HMR 顺、生态成熟 |
| 语言 | **TypeScript 5** | 类型安全，重构信心 |
| 路由 | **react-router-dom 6** | SPA 多路由，App.tsx 30 行搞定 |
| 样式 | **Tailwind CSS 3 + CSS 变量** | utility-first + 设计令牌 |
| 图标 | **lucide-react** | tree-shake 友好、风格统一 |
| 状态 | **useSyncExternalStore + 自定义 store** | 无三方依赖，简洁可控 |
| 数据后端 | **Supabase (PostgreSQL)** | 托管、SDK 完备、Realtime 内置 |
| 动画 | **自研 hooks + CSS** | 没引 framer-motion，包体省 50KB |
| 部署 | **Vite build → COS / Pages** | 纯静态，CDN 友好 |

> **不依赖** SSR / Next.js / Zustand / framer-motion，确保首屏小、热更新快、栈足够轻。

## 4. 目录结构

```
xin4.7kaitou/
├── .github/
│   └── workflows/
│       ├── deploy-pages.yml          # GH Pages 流水线
│       └── deploy-cos.yml            # 腾讯云 COS 流水线
├── docs/
│   ├── QUICKSTART.md                 # 快速开始
│   ├── CONFIGURATION.md              # 详细配置
│   ├── PROJECT_SUMMARY.md            # 本文档
│   └── FILES.md                      # 文件清单
├── scripts/
│   ├── _log.mjs                      # ANSI 彩色日志工具
│   ├── deploy-cos.mjs                # COS 上传脚本
│   ├── deploy.mjs                    # 一键部署入口
│   └── README.md
├── supabase/
│   ├── migrations/
│   │   └── 20260511_button_click_tracking.sql
│   └── README.md
├── src/
│   ├── App.tsx                       # 顶层路由
│   ├── main.tsx                      # 入口（域名跳转 + 追踪 + 渲染）
│   ├── index.css                     # 全局样式入口
│   ├── vite-env.d.ts                 # 环境变量类型
│   ├── config/
│   │   └── brand.ts                  # 集中化配置：BRAND/COMPANY/OPS_LINKS/CONTACTS
│   ├── lib/
│   │   ├── supabase.ts               # Supabase client 初始化
│   │   ├── tracker.ts                # 追踪 SDK
│   │   ├── ua.ts                     # UA / referrer / UTM 解析
│   │   ├── domainRouter.ts           # 域名跳转判定
│   │   └── dashboardData.ts          # Dashboard 取数 + 实时订阅
│   ├── hooks/
│   │   └── motion.ts                 # Reveal/Parallax/CountUp/InView/ReducedMotion
│   ├── store/
│   │   ├── content.ts                # PC 站默认内容 + store
│   │   └── useContent.ts             # React hook
│   ├── styles/
│   │   ├── design-tokens.css         # 颜色 / 间距 / 字号 / 阴影 token
│   │   ├── components.css            # 通用组件类
│   │   ├── utilities.css             # 工具类
│   │   └── animations.css            # 动画系统
│   ├── components/
│   │   ├── Hero.tsx                  # 移动端 Hero
│   │   ├── PainPoints.tsx
│   │   ├── CoreFeatures.tsx
│   │   ├── ContactBar.tsx
│   │   ├── SectionHeading.tsx
│   │   ├── Footer.tsx
│   │   ├── Logo.tsx
│   │   ├── RippleButton.tsx          # 水波纹按钮
│   │   ├── motion/
│   │   │   ├── Reveal.tsx
│   │   │   └── CountUp.tsx
│   │   ├── pc/                       # PC 官网组件
│   │   │   ├── NavBar.tsx
│   │   │   ├── PCHero.tsx
│   │   │   ├── PCFeatures.tsx
│   │   │   ├── PCCases.tsx
│   │   │   └── PCFooter.tsx
│   │   └── dashboard/
│   │       └── Charts.tsx
│   └── pages/
│       ├── ConsumerLanding.tsx       # /
│       ├── OpsLanding.tsx            # /ops
│       ├── PCSite.tsx                # /site
│       ├── AdminConsole.tsx          # /admin
│       └── Dashboard.tsx             # /dashboard
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 5. 模块边界

### 5.1 内容来源（从静态到动态）

```
brand.ts (代码常量)          ← 移动端 / 法务字段，发版才能改
   ↓
content.ts (默认内容)        ← PC 站初始值，发版可改
   ↓
localStorage (后台覆盖)      ← 运营在 /admin 实时编辑
   ↓
useContent() React Hook      ← 组件订阅，自动重渲染
```

### 5.2 数据流向

```
用户点击 → tracker.ts 捕获
        → 拼装 payload（visitor_id / session_id / UTM / UA / referrer）
        → supabase.from('button_click').insert()
        → Postgres 落库
        → Dashboard Realtime 订阅推送
        → 图表自动更新
```

### 5.3 域名分发

```
DNS:    www.example.com → PC CDN
        m.example.com   → 移动 CDN
        （都指向同一份 dist/）

main.tsx 启动 → applyDomainRouting()
              → 命中规则跳到对应 path
              → React 渲染对应页面
```

## 6. 关键设计决策

### 6.1 为什么不用 Next.js / SSR？

- 落地页 = 强营销 + 弱状态，**SEO 通过 prerender / og:image 就够**
- SPA + 静态托管成本 ≈ 0（CDN）；SSR 需要 Node 服务器
- Vite SPA 首屏可控在 250KB gzip 内，移动端 3G 也能秒开

### 6.2 为什么内容存 localStorage 不存 Supabase？

- 当前是**单人运营** + 内部预览场景；localStorage 足够轻
- 改起来 0 延迟、0 网络抖动
- 需要多人协作时，把 store 接口换成 Supabase 即可（同步成本 1 天）

```ts
// src/store/content.ts
function loadContent(): SiteContent {
  // 改成：return await supabase.from('site_content').select().single()
}
```

### 6.3 为什么不上 framer-motion？

- 自研动画系统总共 ~250 行 hooks + 130 行 CSS，覆盖 Reveal / Parallax / CountUp / 渐变流动 / 脉冲 / 漂浮 6 种场景
- framer-motion gzip 后约 45KB，自研约 3KB
- 完全控制 `prefers-reduced-motion` 与触屏跳过

### 6.4 为什么环境变量 + 后台并存？

| 改的人 | 怎么改 | 何时生效 |
| --- | --- | --- |
| 运维 | 改 Secrets / 环境变量 | 下次构建 |
| 开发 | 改 `brand.ts` | 下次构建 |
| 运营 | 在 `/admin` 拖拽 | 实时 |

各司其职，不互相侵入。

## 7. 性能与可访问性

- **首屏 gzip < 250 KB**：lucide 按需导入、no framer-motion、Tailwind purge
- **动画 GPU 友好**：只动 `transform / opacity`，will-change 仅声明在激活元素上
- **prefers-reduced-motion**：所有 hook 与 CSS 自动尊重
- **触屏跳过视差**：`(hover: none)` 直接关
- **IntersectionObserver**：动画进视口才触发，首屏不阻塞
- **404 → SPA fallback**：GitHub Pages 流水线复制 `index.html → 404.html`

## 8. 安全

- **Supabase RLS**：`button_click` 表只允许 `anon` insert，禁止 select（详见 `supabase/README.md`）
- **anon key 是公开的，不要放 service_role key**
- **COS 部署用子账号 + 最小权限 PutObject**
- **`.env.local` 已在 `.gitignore`**

## 9. 后续路线（建议）

- **多语言（i18n）**：用 `react-intl` 或自研 dict.ts，所有文案改成 key
- **A/B 实验**：在 `tracker.ts` 加 `variant_id` 字段，配合 Supabase Edge Function 做分桶
- **私域沉淀**：表单收集 → 写入 Supabase → 飞书 webhook 通知销售
- **CMS 化**：把 `content.ts` 切到 Supabase，开放多人在线编辑
- **SEO 增强**：用 `@vite-plugin-react/prerender` 给 `/`、`/site` 做静态化

## 10. 验收清单

打开 dev / preview 服务后，逐项检查：

- [ ] `/` 移动端 Hero / 痛点 / 功能 / 联系条 正常显示
- [ ] `/ops` 运营版文案展示
- [ ] `/site` PC 站全部 5 个区块；CountUp 数字滚动；Reveal 错峰淡入；Hero 鼠标视差
- [ ] `/admin` 编辑任意字段并保存 → 切到 `/site` 立刻看到变化
- [ ] `/dashboard` 至少能加载（即使 Supabase 未配，也不应崩溃）
- [ ] 在 PC 上点任意 CTA → `Network` 面板能看到 Supabase `button_click` 请求（如已配）
- [ ] DevTools 切移动端模拟 → 所有页面无横向滚动
- [ ] `prefers-reduced-motion` 开启 → 动画停掉，元素直接显示终态
