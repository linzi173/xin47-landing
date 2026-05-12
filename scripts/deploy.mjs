/**
 * 一键部署：检查依赖 → 构建 → 上传到腾讯云 COS
 *
 * 使用：
 *   npm run deploy           # 构建 + COS
 *   node scripts/deploy.mjs --skip-build   # 跳过构建（已经 build 过）
 *   node scripts/deploy.mjs --target cos   # 仅 COS（默认）
 *
 * 通过环境变量配置部署目标，详见 scripts/deploy-cos.mjs
 */
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { c, log, fmtDuration } from './_log.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const args = process.argv.slice(2)
const flags = {
  skipBuild: args.includes('--skip-build'),
  target: getArg('--target') || 'cos',
}
function getArg(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : null
}

const isWin = process.platform === 'win32'
const npmCmd = isWin ? 'npm.cmd' : 'npm'

function run(cmd, argv, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, argv, {
      cwd: ROOT,
      stdio: 'inherit',
      shell: isWin,
      env: { ...process.env, ...opts.env },
    })
    child.on('exit', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`${cmd} ${argv.join(' ')} 退出码 ${code}`))
    })
    child.on('error', reject)
  })
}

async function main() {
  const t0 = Date.now()
  log.banner(`一键部署 → ${flags.target.toUpperCase()}`)

  /* ---------- 1. 依赖检查 ---------- */
  log.step('检查依赖 …')
  if (!existsSync(path.join(ROOT, 'node_modules'))) {
    log.warn('未找到 node_modules，正在执行 npm install')
    await run(npmCmd, ['install'])
  } else {
    log.success('node_modules 已就绪')
  }

  /* ---------- 2. 构建 ---------- */
  if (!flags.skipBuild) {
    log.step('构建产物 …')
    await run(npmCmd, ['run', 'build'])
    log.success('build 完成')
  } else {
    log.warn('跳过构建（--skip-build）')
  }

  /* ---------- 3. 部署 ---------- */
  log.step(`部署到 ${c.bold(flags.target)} …`)
  if (flags.target === 'cos') {
    await run('node', ['scripts/deploy-cos.mjs'])
  } else {
    log.error(`未知 target: ${flags.target}（支持: cos）`)
    process.exit(1)
  }

  log.divider()
  log.success(`部署完成 ${c.dim(`(${fmtDuration(Date.now() - t0)})`)}`)
}

main().catch((err) => {
  log.error(err?.stack || err?.message || String(err))
  process.exit(1)
})
