/**
 * 腾讯云 COS 部署脚本
 *
 * 使用：
 *   1. 在 .env 或环境变量中配置：
 *        COS_SECRET_ID=AKIDxxxxxx
 *        COS_SECRET_KEY=xxxxxxxxx
 *        COS_BUCKET=zhilian-1300000000     ← 必须包含 APPID
 *        COS_REGION=ap-guangzhou
 *        COS_PREFIX=                       ← 可选，上传到 bucket 内子目录（如 site/）
 *        COS_DOMAIN=https://www.example.com  ← 可选，部署完成后输出访问地址
 *   2. 先执行 npm run build 生成 dist/
 *   3. 执行 node scripts/deploy-cos.mjs 或 npm run deploy:cos
 *
 * 行为：
 *   - 递归扫描 dist/，并发上传到 COS
 *   - HTML / json / 其它根文件：Cache-Control: no-cache
 *   - assets/ 下带 hash 的文件：Cache-Control: public, max-age=31536000, immutable
 *   - 全部上传完成后输出访问地址
 *
 * 退出码：
 *   0 全部成功
 *   1 配置缺失
 *   2 上传失败
 */
import { createReadStream, statSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { c, log, fmtBytes, fmtDuration } from './_log.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')

/* ============ 1. 校验环境 ============ */
const env = {
  SecretId: process.env.COS_SECRET_ID,
  SecretKey: process.env.COS_SECRET_KEY,
  Bucket: process.env.COS_BUCKET,
  Region: process.env.COS_REGION,
  Prefix: (process.env.COS_PREFIX || '').replace(/^\/+|\/+$/g, ''),
  Domain: process.env.COS_DOMAIN || '',
}

function assertConfig() {
  const missing = ['SecretId', 'SecretKey', 'Bucket', 'Region'].filter(
    (k) => !env[k],
  )
  if (missing.length > 0) {
    log.error(`COS 配置缺失：${missing.map((m) => `COS_${envKey(m)}`).join(', ')}`)
    log.info('请在环境变量或 .env.local 中补全后重试')
    process.exit(1)
  }
}
function envKey(k) {
  return k
    .replace(/([A-Z])/g, '_$1')
    .toUpperCase()
    .replace(/^_/, '')
}

/* ============ 2. 扫描 dist ============ */
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) files.push(...(await walk(full)))
    else if (e.isFile()) files.push(full)
  }
  return files
}

/* ============ 3. 元信息 ============ */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.map': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
}
function mimeOf(file) {
  return MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'
}
const HASHED_PATTERN = /[.-][a-f0-9]{8,}\.[a-z0-9]+$/i
function cacheOf(relKey) {
  // assets/index-3a4b5c6d.js → 长缓存；其它（如 index.html）→ no-cache
  if (
    relKey.startsWith('assets/') ||
    HASHED_PATTERN.test(relKey)
  ) {
    return 'public, max-age=31536000, immutable'
  }
  return 'no-cache, max-age=0, must-revalidate'
}

/* ============ 4. 主流程 ============ */
async function main() {
  log.banner('腾讯云 COS · 部署')
  assertConfig()

  // 校验 dist 存在
  try {
    statSync(DIST)
  } catch {
    log.error(`未找到构建产物 ${c.dim(DIST)}`)
    log.info('请先执行 npm run build')
    process.exit(1)
  }

  // 动态加载 SDK（避免本地未安装时阻塞其它脚本）
  let COS
  try {
    COS = (await import('cos-nodejs-sdk-v5')).default
  } catch (err) {
    log.error('找不到依赖：cos-nodejs-sdk-v5')
    log.info('请运行：npm install cos-nodejs-sdk-v5 --save-dev')
    process.exit(1)
  }

  const cos = new COS({
    SecretId: env.SecretId,
    SecretKey: env.SecretKey,
    FileParallelLimit: 5,
    ChunkParallelLimit: 5,
  })

  log.info(`Bucket  ${c.cyan(env.Bucket)} ${c.dim(`(${env.Region})`)}`)
  if (env.Prefix) log.info(`Prefix  ${c.cyan(env.Prefix + '/')}`)

  log.step('扫描产物 …')
  const files = await walk(DIST)
  if (files.length === 0) {
    log.error('dist/ 为空，无可上传文件')
    process.exit(1)
  }
  const totalBytes = files.reduce((acc, f) => acc + statSync(f).size, 0)
  log.success(`共 ${c.bold(files.length)} 个文件，${c.bold(fmtBytes(totalBytes))}`)

  // 并发上传
  log.step('开始上传 …')
  const t0 = Date.now()
  const concurrency = 6
  let completed = 0
  let failed = 0
  const failures = []

  const queue = files.map((file) => ({
    file,
    key: toKey(file),
    size: statSync(file).size,
  }))

  async function uploadOne(task) {
    const { file, key, size } = task
    try {
      await new Promise((resolve, reject) => {
        cos.putObject(
          {
            Bucket: env.Bucket,
            Region: env.Region,
            Key: key,
            Body: createReadStream(file),
            ContentLength: size,
            ContentType: mimeOf(file),
            CacheControl: cacheOf(relKey(file)),
          },
          (err, data) => {
            if (err) reject(err)
            else resolve(data)
          },
        )
      })
      completed++
    } catch (err) {
      failed++
      failures.push({ key, message: err?.message || String(err) })
    } finally {
      log.progress(completed + failed, files.length, c.dim(key))
    }
  }

  // 简易并发池
  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      const task = queue.shift()
      if (!task) return
      await uploadOne(task)
    }
  })
  await Promise.all(workers)

  const dur = Date.now() - t0
  log.divider()

  if (failed > 0) {
    log.error(`${failed} 个文件上传失败：`)
    failures.slice(0, 10).forEach((f) =>
      console.log(`  ${c.red('•')} ${f.key}  ${c.dim(f.message)}`),
    )
    if (failures.length > 10) log.info(`...还有 ${failures.length - 10} 条`)
    process.exit(2)
  }

  log.success(
    `全部 ${c.bold(files.length)} 个文件上传完成 ${c.dim(`(${fmtDuration(dur)})`)}`,
  )

  if (env.Domain) {
    const url = env.Domain.replace(/\/+$/, '') + '/' + (env.Prefix ? `${env.Prefix}/` : '')
    log.info(`访问地址 ${c.cyan(url)}`)
  } else {
    log.info(
      `访问地址 ${c.cyan(`https://${env.Bucket}.cos.${env.Region}.myqcloud.com/${env.Prefix ? env.Prefix + '/' : ''}`)}`,
    )
  }
}

function relKey(file) {
  return path.relative(DIST, file).split(path.sep).join('/')
}
function toKey(file) {
  const rel = relKey(file)
  return env.Prefix ? `${env.Prefix}/${rel}` : rel
}

main().catch((err) => {
  log.error(err?.stack || err?.message || String(err))
  process.exit(2)
})
