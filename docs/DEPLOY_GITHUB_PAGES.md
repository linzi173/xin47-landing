# 部署到 GitHub Pages（无需本地 Node / Git）

> 状态确认：本机暂无 `node` `npm` `git`，但只要有浏览器和 GitHub 账号就能完成全流程，5–10 分钟上线。

## 总览

```
你的电脑（本地源码）  ──► GitHub 仓库（云端）  ──► Actions 自动构建  ──► GitHub Pages（在线网址）
```

仓库 `.github/workflows/deploy-pages.yml` 已经写好，做了三件事：

1. 用 Node 20 安装依赖
2. `BASE_PATH=/<repo>/ npm run build` 构建到 `dist/`
3. 复制 `index.html → 404.html` 解决 SPA 路由刷新 404
4. 上传到 GitHub Pages

你**唯一**要做的事 = **把代码送到 GitHub 仓库**。下面三条路任选其一。

## 路线 A：GitHub 网页上传（零依赖，最快）

> 适合：不想装任何东西，只想把现在做的网站赶紧看一眼。

### A1. 注册 / 登录 GitHub

1. 打开 [github.com](https://github.com)
2. 右上角 **Sign up**（或 Sign in）
3. 邮箱验证、设置用户名 `<your-username>`

### A2. 创建空仓库

1. 右上角 **+** → **New repository**
2. 字段填写：
   - **Repository name**：`xin47-landing`（任意，**避免** `xin4.7kaitou` 这种带点的，URL 编码可能踩坑）
   - **Description**：可留空
   - **Visibility**：Public（GitHub Pages 免费版只支持 Public）
   - **不要**勾选「Add a README file」
   - **不要**勾选「Add .gitignore」
   - **不要**勾选「Choose a license」
3. 点 **Create repository**

> 你会看到一个空仓库页，顶部有 "Quick setup" 区域，先别管。

### A3. 拖拽上传整个项目

1. 页面中部找到链接 **uploading an existing file**（在 "or push an existing repository from the command line" 下面）
2. 进入 Upload 页面
3. **关键：先排除 `node_modules` 和 `dist`**（如果存在）。你电脑上本来就没装 Node，所以这两个目录应该都不存在，可以放心整盘拖
4. 文件资源管理器里打开 `C:\Users\Administrator\xin4.7kaitou`，**全选**（`Ctrl+A`）所有内容（包括 `.github`、`.env.example` 等隐藏文件）
5. 拖拽到浏览器的 Upload 区域
6. 等所有文件都显示绿色对勾（约 50 个文件，应该 < 30 秒）
7. 页面下方填写 commit message：`Initial commit`
8. 点 **Commit changes**

> 💡 如果 `.github` 文件夹拖不进去（Windows 资源管理器有时会忽略点开头的文件夹），手动进入 `.github/workflows`，把 `deploy-pages.yml` 单独拖进对应路径上传即可。

### A4. 开启 GitHub Pages

1. 仓库页 → 顶部 **Settings**
2. 左侧菜单 → **Pages**
3. **Build and deployment** → **Source** → 下拉选 **GitHub Actions**
4. 不需要点任何按钮，选完即生效

### A5. 等 Actions 跑完

1. 仓库页 → 顶部 **Actions** 标签
2. 应该已经有一个名为 **Deploy to GitHub Pages** 的运行任务，黄色圆圈表示进行中
3. 点进去看进度，约 2–3 分钟后变成绿色对勾
4. 任务完成后，回到 **Settings → Pages**，会显示访问地址：

```
https://<your-username>.github.io/xin47-landing/
```

5. 直接点开

> 第一次部署可能需要等 1–2 分钟 DNS 生效，刷新几次。

## 路线 B：装 GitHub Desktop（图形界面）

> 适合：以后还会改这个项目，想要 GUI 工具长期用。

### B1. 下载安装

1. 打开 [desktop.github.com](https://desktop.github.com)
2. 下载 **Download for Windows (64bit)**（约 150 MB）
3. 双击 `GitHubDesktopSetup-x64.exe`，等待安装（不需要管理员权限）
4. 安装完会自动打开

### B2. 登录 + 添加本地项目

1. **File → Options → Accounts → Sign in to GitHub.com**，浏览器跳转完成 OAuth
2. **File → Add local repository → Choose**，选 `C:\Users\Administrator\xin4.7kaitou`
3. 提示「This directory does not appear to be a Git repository. Would you like to create a repository here?」→ 点 **create a repository**
4. **Name** 填 `xin47-landing`，其它默认 → **Create Repository**

### B3. 首次提交 + 发布

1. 左下角看到所有文件都在 **Changes** 列表里
2. 左下角填 Summary：`Initial commit`，点 **Commit to main**
3. 顶部按钮变成 **Publish repository**
4. 点 **Publish repository**：
   - **Name**：`xin47-landing`
   - 取消勾选 ☐ **Keep this code private**（必须 Public）
   - 点 **Publish repository**
5. 浏览器打开新仓库 → 按路线 A 的 **A4 + A5** 步骤开启 Pages 等部署

## 路线 C：装 Git for Windows（命令行）

> 适合：习惯命令行的开发者。

### C1. 下载安装

1. 打开 [git-scm.com/download/win](https://git-scm.com/download/win)
2. 下载并双击运行（约 50 MB）
3. 安装界面**全部默认下一步**即可
4. 装完关闭并重新打开 PowerShell，验证：

```powershell
git --version
# 应该输出 git version 2.4x.x
```

### C2. 初次配置

```powershell
git config --global user.name "你的名字"
git config --global user.email "你的邮箱@example.com"
```

### C3. 在 GitHub 网页创建空仓库

参考路线 A 的 A1–A2，但**不要**点 Upload，复制仓库的 HTTPS 地址（形如 `https://github.com/你的名字/xin47-landing.git`）。

### C4. 本地 init + push

```powershell
# 在项目根目录
cd C:\Users\Administrator\xin4.7kaitou

# 初始化
git init
git add .
git commit -m "Initial commit"

# 关联远端并推送
git branch -M main
git remote add origin https://github.com/你的名字/xin47-landing.git
git push -u origin main
```

> 第一次 push 浏览器会弹 OAuth 授权，登录确认即可。

接下来按路线 A 的 **A4 + A5** 开启 Pages、看 Actions 跑完。

## 配置 Supabase（可选）

部署上线后，追踪事件不会上报到数据库（本地没配 Supabase）。如果想启用：

1. 仓库页 → **Settings → Secrets and variables → Actions → New repository secret**
2. 添加两条：

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://你的项目.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGc...` |

3. **Actions** 标签 → 找最后一次 workflow → 右上角 **Re-run all jobs**
4. 等部署完成，新 build 已携带凭证

> 申请 Supabase 凭证步骤见 [`CONFIGURATION.md` 1.3 节](./CONFIGURATION.md#13-申请步骤)。

## 常见问题

**Q：拖拽上传时 `.github` 文件夹消失？**
A：Windows 资源管理器有时会过滤点开头的文件夹。手动进入 `.github\workflows\`，单独把 `deploy-pages.yml` 拖到 GitHub 网页 Upload 页面，**File path** 填 `.github/workflows/deploy-pages.yml`。

**Q：Actions 失败，红色叉子？**
A：点进失败任务看日志：
- `npm ci` 报错 → `package-lock.json` 没上传，回去补传
- `Cannot find module '@/...'` → `vite.config.ts` 没上传
- 其它 → 把日志贴回来，我帮你看

**Q：Pages 显示 404？**
A：仓库 Settings → Pages 必须 **Source = GitHub Actions**（不是 Deploy from a branch）。

**Q：访问域名是 `username.github.io/xin47-landing/`，子路由刷新 404？**
A：workflow 已经做了 `404.html` 兜底，不会有这问题。如果有，检查 Actions 日志里 `cp dist/index.html dist/404.html` 这一步是否成功。

**Q：用了带点的仓库名（如 `xin4.7kaitou`）？**
A：URL 里会变成 `/xin4.7kaitou/`，**小数点是合法 URL 字符**，技术上能跑。但极少数浏览器/CDN 会做奇怪的 path 解析，**强烈建议用 `xin47-landing` 这种纯字母名**。改名很简单：仓库 Settings → 顶部 Repository name → 改名 → Rename。

**Q：以后改了代码怎么再发布？**
A：路线 B/C 改完文件后 commit + push，Actions 自动跑；路线 A 在 GitHub 网页直接编辑文件 → Commit。

## 下一步

部署成功后，**把 URL 发给我**，我帮你逐项验收：

- [ ] `/` 移动端 Hero / 痛点 / 功能 / 联系条
- [ ] `/ops` 运营版
- [ ] `/site` PC 官网（CountUp / Reveal / 鼠标视差 / 主按钮脉冲 / Hero 标题流动渐变）
- [ ] `/admin` 编辑保存 → `/site` 实时同步
- [ ] `/dashboard` Supabase 配置后实时数据更新
