import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * 部署 base path：
 * - 默认 '/'（自有域名 / 腾讯云 COS 根路径）
 * - GitHub Pages 子路径请通过环境变量传入，如 BASE_PATH=/xin4.7kaitou/
 *   构建脚本会在 GitHub Actions 中自动注入仓库名
 */
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    host: true,
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1024,
  },
})
