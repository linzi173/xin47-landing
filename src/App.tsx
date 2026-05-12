import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ConsumerLanding from './pages/ConsumerLanding'
import OpsLanding from './pages/OpsLanding'
import PCSite from './pages/PCSite'
import AdminConsole from './pages/AdminConsole'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 移动落地页（消费者 / 决策者） */}
        <Route path="/" element={<ConsumerLanding />} />
        {/* 移动落地页（运营人员） */}
        <Route path="/ops" element={<OpsLanding />} />
        {/* PC 官网（数据由 localStorage 内容仓储驱动） */}
        <Route path="/site" element={<PCSite />} />
        {/* 后台管理：编辑官网内容 */}
        <Route path="/admin" element={<AdminConsole />} />
        {/* 数据分析仪表板 */}
        <Route path="/dashboard" element={<Dashboard />} />
        {/* 兜底：未知路径回到首页 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
