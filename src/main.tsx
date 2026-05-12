import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { initTracker } from '@/lib/tracker'
import { applyDomainRouting } from '@/lib/domainRouter'
import './index.css'

// 1. 域名跳转：根据访问主机名决定跳到 PC 站还是保持移动端
//    - 开发环境（localhost/局域网/*.local）跳过
//    - /admin /dashboard /ops 等保留路径跳过
//    必须在 React 渲染之前同步执行，否则会出现一闪
const redirected = applyDomainRouting({
  // 默认规则已覆盖 pc./www./m./mobile./wap./h5.；如需扩展，请使用环境变量
  // VITE_PC_DOMAINS、VITE_MOBILE_DOMAINS（详见 .env.example）
  debug: import.meta.env.DEV,
})

if (!redirected) {
  // 2. 启动全局点击追踪
  initTracker()

  // 3. 渲染应用
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}
