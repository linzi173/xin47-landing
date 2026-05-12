# 快速开始

> 目标：**5 分钟内**在本地跑起来；**15 分钟内**完成一次生产部署。

## 1. 环境要求

| 依赖 | 版本 | 备注 |
| --- | --- | --- |
| Node.js | ≥ 18.18（推荐 20 LTS） | 用 [nvm](https://github.com/nvm-sh/nvm) 管理多版本 |
| npm | ≥ 9 | `npm -v` 检查 |
| Git | 任意 | 克隆代码 |

> 不需要安装 PostgreSQL —— Supabase 提供托管数据库；本地预览不配置 Supabase 也能跑（追踪事件会只打印不上报）。

## 2. 克隆 & 安装

```bash
git clone <your-repo-url> xin47-landing
cd xin47-landing
npm install
```

依赖安装完毕后会出现 `node_modules/`。

## 3. 配置环境变量（可选）

复制示例文件：

```bash
# Windows PowerShell
Copy-Item .env.example .env.local

# macOS / Linux
cp .env.example .env.local
```

最小可用配置（不填也能跑，但追踪不会上报）：

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJI...你的 anon key...
```

> 完整配置项见 [CONFIGURATION.md](./CONFIGURATION.md)

## 4. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问：

| 路径 | 页面 |
| --- | --- |
| http://localhost:5173/ | 移动端落地页（消费者 / 决策者） |
| http://localhost:5173/ops | 移动端落地页（运营人员） |
| http://localhost:5173/site | PC 官网 |
| http://localhost:5173/admin | 后台内容管理 |
| http://localhost:5173/dashboard | 行为数据看板 |

> 开发环境（localhost）**不会触发域名跳转**，可以随意切换路径预览。

## 5. 在管理后台编辑内容

1. 访问 http://localhost:5173/admin
2. 修改任意字段（Hero 标题 / 功能卡片 / 案例数据 / 联系方式）
3. 点击 **保存** —— 内容写入 `localStorage`，`/site` 实时同步刷新

> 内容持久化基于 `localStorage`，跨设备不同步；如需多端同步，将 store 切到 Supabase（参考 [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) 第 6 节）。

## 6. 构建生产包

```bash
npm run build
```

产物输出到 `dist/`，体积约 250 KB（gzip）。

```bash
npm run preview
```

预览生产构建：http://localhost:4173

## 7. 部署

三种方式任选其一：

### 方式 A：腾讯云 COS 一键

```bash
# 在 .env.local 配置 COS_SECRET_ID / COS_SECRET_KEY / COS_BUCKET / COS_REGION
npm run deploy
```

详见 [`scripts/README.md`](../scripts/README.md)。

### 方式 B：GitHub Pages

1. 在 repo Settings → Pages 选择 **GitHub Actions** 作为 Source
2. 在 Secrets 配置 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`
3. `git push origin main` 自动构建并发布

### 方式 C：任意静态托管

```bash
npm run build
# 把 dist/ 上传到 Vercel / Netlify / Cloudflare Pages / OSS / S3
```

## 8. 常见问题

**Q：localhost 打不开？**
A：检查端口 `5173` 是否被占用，或改用 `npm run dev -- --port 8080`。

**Q：浏览器控制台输出 `[supabase] 未配置...`？**
A：正常。表示 Supabase 没配，追踪事件只打印不上报。配 `.env.local` 即可解决。

**Q：管理后台改了内容，PC 站 `/site` 没变？**
A：本机 `localStorage` 是按 origin 隔离的，确保两个标签页都在 `http://localhost:5173` 下；强刷新 `Ctrl+F5` 一次。

**Q：动画卡顿 / 元素 jitter？**
A：检查浏览器是否开启 `prefers-reduced-motion`，或在 DevTools Performance 面板查 GPU 合成层。

**Q：部署到 GitHub Pages 后样式 404？**
A：构建时未传 `BASE_PATH`。流水线已经自动注入仓库名；手动构建用 `npm run build:gh`。

## 9. 下一步

- 看[配置项总览](./CONFIGURATION.md) → 把站点改成自己的品牌
- 看[项目总结](./PROJECT_SUMMARY.md) → 理解整体架构与各模块边界
- 看[文件清单](./FILES.md) → 找到某个具体能力的代码在哪里
