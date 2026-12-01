import { Navigate, Route, Routes } from 'react-router'
import AppLayout from './layout/AppLayout'
import NotFoundPage from './NotFoundPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import JobsPage from '../features/jobs/pages/JobsPage'
import QualityPage from '../features/quality/pages/QualityPage'
import ExplorerPage from '../features/explorer/pages/ExplorerPage'
import AnalystPage from '../features/analyst/pages/AnalystPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/explorador" element={<ExplorerPage />} />
        <Route path="/analista" element={<AnalystPage />} />
        <Route path="/procesamiento" element={<JobsPage />} />
        <Route path="/jobs" element={<Navigate to="/procesamiento" replace />} />
        <Route path="/calidad" element={<QualityPage />} />
        <Route path="/ejecuciones" element={<Navigate to="/procesamiento" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
