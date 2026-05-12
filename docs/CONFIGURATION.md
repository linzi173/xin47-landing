# 详细配置

> 本文档列出所有运行时与构建期可配置项，告诉你：**改什么**、**改在哪里**、**怎样生效**。

## 配置层级（从低到高优先级）

```
1. 代码默认值       src/config/brand.ts、src/lib/domainRouter.ts
2. 环境变量         .env / .env.local / GitHub Secrets / 托管平台变量
3. 管理后台覆盖     /admin → localStorage（仅 PC 内容；优先级最高，运营可即时编辑）
```

> **原则**：能用环境变量解决的，绝不写死在代码里；能用后台编辑的，绝不发版改代码。

## 一、Supabase 配置（数据上报 / 实时订阅）

### 1.1 在哪里改

**前端运行时**：`.env.local`（开发）/ GitHub Secrets（CI）/ 托管平台变量（生产）

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

**后端建表**：`supabase/migrations/*.sql`（一次性执行）

### 1.2 怎样生效

- 启动时 `src/lib/supabase.ts` 读环境变量并创建 client
- 留空：`supabase` 导出为 `null`，追踪事件**只打印不上报**，控制台输出警告
- 配置完整：`HAS_SUPABASE = true`，全站追踪、Dashboard 实时订阅、管理后台云端同步全部启用

### 1.3 申请步骤

1. 注册 [supabase.com](https://supabase.com)，创建新项目（免费层够用 50K MAU）
2. Project Settings → API 复制：
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`
3. SQL Editor 执行 `supabase/migrations/20260511_button_click_tracking.sql`
4. 完成

> ⚠️ 不要把 **service_role** key 放在前端环境变量里。前端只能用 anon key。

## 二、运营人员对接链接

### 2.1 在哪里改

`.env.local` 配置（一次性，不上 git）：

```env
VITE_OPS_SALES_WEWORK=https://work.weixin.qq.com/ca/cawcdexxxxxxxxx
VITE_OPS_SALES_QRCODE=https://cdn.example.com/sales-qr.png
VITE_OPS_CUSTOMER_GROUP=https://work.weixin.qq.com/gm/xxxxxxxx
VITE_OPS_CONSULT_FORM=https://jinshuju.net/f/xxxxx
VITE_OPS_DEMO_BOOKING=https://calendly.com/zhilian/demo
VITE_OPS_DEMO_VIDEO=https://www.bilibili.com/video/BVxxxxxxxx
VITE_OPS_BROCHURE_PDF=https://cdn.example.com/brochure.pdf
```

代码出口（统一从这里取，不要直接读 `import.meta.env`）：

```ts
import { OPS_LINKS, hasOpsLink } from '@/config/brand'

OPS_LINKS.salesWework        // 销售企微短链
OPS_LINKS.salesQrcode        // 销售二维码图片
OPS_LINKS.customerGroup      // 客户群活码
OPS_LINKS.consultForm        // 咨询表单
OPS_LINKS.demoBooking        // demo 预约
OPS_LINKS.demoVideo          // demo 视频
OPS_LINKS.brochurePdf        // 产品手册

hasOpsLink('salesWework')    // 判断是否配置，用于条件渲染
```

### 2.2 字段语义

| 字段 | 形态 | 典型场景 |
| --- | --- | --- |
| `salesWework` | 企微外部联系人短链 | "立即体验" / "预约演示" 跳转 |
| `salesQrcode` | 二维码图片 URL | 移动端长按识别 |
| `customerGroup` | 群活码 URL | "加入客户群" 按钮 |
| `consultForm` | 表单页 URL | 销售忙时的兜底入口 |
| `demoBooking` | Calendly / 飞书会议链接 | "预约演示" CTA |
| `demoVideo` | 视频站长链 | "观看演示" 按钮 |
| `brochurePdf` | PDF 直链 | 给法务 / 采购评估 |

### 2.3 接入位置

- 移动端 CTA：`src/components/Hero.tsx` `src/components/ContactBar.tsx`
- PC 端 CTA：`src/components/pc/PCHero.tsx` `src/components/pc/PCFooter.tsx`
- 后台可编辑文案，但**跳转目标**用 `OPS_LINKS`

> 未填的字段建议用 `hasOpsLink()` 判断后隐藏按钮，避免用户点了无效链接。

## 三、腾讯云 COS 配置（部署）

### 3.1 在哪里改

**仅构建期 / 部署期使用，不会进入前端产物**。

| 字段 | 必填 | 示例 |
| --- | --- | --- |
| `COS_SECRET_ID` | ✅ | `AKIDxxxxxxxx`（建议子账号） |
| `COS_SECRET_KEY` | ✅ | `xxxxxxxx` |
| `COS_BUCKET` | ✅ | `zhilian-1300000000`（必须含 APPID） |
| `COS_REGION` | ✅ | `ap-guangzhou` |
| `COS_PREFIX` | ❌ | `site`（子目录） |
| `COS_DOMAIN` | ❌ | `https://www.example.com`（自定义域） |

### 3.2 怎样生效

- **本地一键部署**：把 4 个必填项写进 `.env.local`，然后 `npm run deploy`
- **GitHub Actions**：在 repo Settings → Secrets 配置，由 `.github/workflows/deploy-cos.yml` 注入

### 3.3 子账号最小权限

避免使用主账号 SecretId！步骤：

1. 腾讯云控制台 → 访问管理 → 用户 → 子用户 → 新建
2. 给子账号绑定**自定义策略**：

```json
{
  "version": "2.0",
  "statement": [
    {
      "effect": "allow",
      "action": ["cos:PutObject", "cos:GetObject", "cos:HeadObject"],
      "resource": ["qcs::cos:ap-guangzhou:uid/1300000000:zhilian-1300000000/*"]
    }
  ]
}
```

3. 用子账号的 SecretId / SecretKey 配置部署脚本

## 四、公司信息

### 4.1 在哪里改

`.env.local`：

```env
VITE_COMPANY_LEGAL_NAME=智链科技有限公司
VITE_COMPANY_ENGLISH_NAME=Zhilian Tech Inc.
VITE_COMPANY_ADDRESS=上海市浦东新区张江高科技园区博云路 2 号
VITE_COMPANY_EMAIL=hello@example.com
VITE_COMPANY_ICP=沪ICP备12345678号-1
VITE_COMPANY_PUBLIC_SECURITY=沪公网安备 31010602001234 号
VITE_COMPANY_COPYRIGHT_SINCE=2024
VITE_COMPANY_DOMAIN=www.example.com
```

代码出口：

```ts
import { COMPANY } from '@/config/brand'

COMPANY.legalName        // 公司全称
COMPANY.icp              // 备案号
COMPANY.publicSecurity   // 公安备案
COMPANY.copyrightSince   // 版权起始年（自动 © 2024–2026）
```

### 4.2 备案号怎么填

- **ICP 备案**：工信部 [beian.miit.gov.cn](https://beian.miit.gov.cn) 申请，格式 `沪ICP备12345678号-1`
- **公网安备**：[beian.mps.gov.cn](http://beian.mps.gov.cn) 申请，格式 `沪公网安备 31010602001234 号`
- 没有备案号 → 留空字符串，Footer 自动隐藏对应一行

### 4.3 品牌文案

> 公司信息是法务字段；要改前端展示的**品牌文案**（slogan、Hero 标题、痛点描述、功能介绍），请编辑 `src/config/brand.ts` 的 `BRAND / HERO / PAIN_POINTS / CORE_FEATURES / OPS_HERO ...`。

> 要改 PC 站可视化内容（运营可日常编辑的部分），请访问 `/admin` 在线编辑，无需改代码。

## 五、域名跳转

| 环境变量 | 用途 | 示例 |
| --- | --- | --- |
| `VITE_PC_DOMAINS` | PC 域名，逗号分隔 | `www.example.com,pc.example.com` |
| `VITE_MOBILE_DOMAINS` | 移动域名 | `m.example.com,wap.example.com` |

> 留空使用默认规则（`pc.*` / `www.*` / `m.*` / `mobile.*` / `wap.*` / `h5.*` / 根域）。
>
> 详见 `src/lib/domainRouter.ts` 与 README 第 11 步。

## 六、追踪 / 数据上报

### 6.1 自动捕获

`src/main.tsx` 启动时 `initTracker()`：自动捕获所有带 `data-track-name` / 内置标签的点击事件。

### 6.2 手动埋点

```tsx
import { track } from '@/lib/tracker'

track({
  button_name: 'hero_cta_primary',
  button_type: 'cta',
  button_text: '立即体验',
  target_url: '/site#pricing',
})
```

### 6.3 自动 UTM 解析

进入页面时自动解析 URL 上的 `utm_source / utm_medium / utm_campaign / utm_term / utm_content` 并写入首次触达持久化（`sessionStorage`），跨页面跳转不丢失。

## 七、构建期配置

| 变量 | 用途 |
| --- | --- |
| `BASE_PATH` | Vite base path（GitHub Pages 子路径用 `/<repo>/`） |

## 八、调色 / 视觉

- 主色板：`tailwind.config.js`（`neon` / `cyan2` / `ink`）
- 设计令牌：`src/styles/design-tokens.css`
- 组件样式：`src/styles/components.css` / `src/styles/utilities.css`
- 动画：`src/styles/animations.css`

## 九、配置项总览速查表

| 类别 | 文件 | 后台可编辑 | 环境变量可覆盖 |
| --- | --- | :---: | :---: |
| Supabase 凭证 | `.env` | ❌ | ✅ |
| 品牌名 / Logo | `src/config/brand.ts` `BRAND` | ❌ | ❌ |
| 联系方式 | `src/config/brand.ts` `CONTACTS` | ❌ | ✅ |
| 公司信息 | `src/config/brand.ts` `COMPANY` | ❌ | ✅ |
| 运营人员链接 | `src/config/brand.ts` `OPS_LINKS` | ❌ | ✅ |
| 移动端 Hero / 痛点 / 功能 | `src/config/brand.ts` | ❌ | ❌ |
| PC 站全部内容 | `src/store/content.ts` 默认值 | ✅ `/admin` | ❌ |
| 域名跳转规则 | `src/lib/domainRouter.ts` | ❌ | ✅ |
| 部署目标（COS） | `.env` / GitHub Secrets | ❌ | ✅ |
