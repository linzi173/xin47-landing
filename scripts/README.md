# 部署脚本

本目录提供本地一键部署能力，配合 `.github/workflows/` 下的流水线即可完成多渠道发布。

## 文件清单

| 文件 | 作用 |
| --- | --- |
| `_log.mjs` | 零依赖 ANSI 彩色日志（自动检测 TTY / NO_COLOR / CI） |
| `deploy-cos.mjs` | 腾讯云 COS 上传脚本（递归扫描 `dist/`，并发上传，HTML 不缓存、hashed assets 长缓存） |
| `deploy.mjs` | 一键入口：依赖检查 → `npm run build` → 调用 `deploy-cos.mjs` |

## 一键部署到腾讯云 COS

```bash
# 1. 准备凭证
cp .env.example .env.local
# 编辑 .env.local 填入 COS_SECRET_ID / COS_SECRET_KEY / COS_BUCKET / COS_REGION

# 2. 安装依赖（首次）
npm install

# 3. 一键部署
npm run deploy

# 或者跳过 build 直接上传（已经 build 过）
node scripts/deploy.mjs --skip-build
```

终端会显示步骤化进度：

```
══════════════════════════════
  一键部署 → COS
══════════════════════════════
18:01:23 ▶ 检查依赖 …
18:01:23 ✔ node_modules 已就绪
18:01:23 ▶ 构建产物 …
…
18:01:35 ▶ 部署到 cos …
18:01:35 ▶ 扫描产物 …
18:01:35 ✔ 共 24 个文件，1.2MB
18:01:35 ▶ 开始上传 …
18:01:38 ████████████████████████ 100.0%  24/24
18:01:38 ✔ 全部 24 个文件上传完成 (3.1s)
18:01:38 ℹ 访问地址 https://your-bucket-1300000000.cos.ap-guangzhou.myqcloud.com/
```

## COS 缓存策略

| 路径 | Cache-Control |
| --- | --- |
| `assets/*` 或带 hash 的静态资源 | `public, max-age=31536000, immutable` |
| `index.html` / 根目录文件 | `no-cache, max-age=0, must-revalidate` |

> ⚡ 这样可以保证用户每次打开都拉到最新 HTML，HTML 内引用的 hashed 资源走 CDN 长缓存

## 安全建议

- **永远不要把 `.env.local` 提交到 Git**（已被 `.gitignore` 忽略）
- COS 凭证使用**子账号 + 最小权限**：仅给目标 Bucket 的 PutObject 权限
- 生产部署优先走 GitHub Actions（凭证存放在 repo Secrets，不下发到本地）

## 错误处理

- **配置缺失**：脚本启动即检查 `COS_SECRET_ID / COS_SECRET_KEY / COS_BUCKET / COS_REGION`，缺一即退出码 `1`
- **找不到 dist/**：提示先 `npm run build`，退出码 `1`
- **未安装 SDK**：提示 `npm install cos-nodejs-sdk-v5`，退出码 `1`
- **上传失败**：脚本会继续尝试其它文件，最终汇总失败列表并退出码 `2`，不会中断流水线后续清理
