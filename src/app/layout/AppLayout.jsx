import { Outlet, useLocation } from 'react-router'
import Header from './Header'
import Sidebar from './Sidebar'
import { PAGES } from './navigation'
import { useLocalStorage } from '../../shared/hooks/useLocalStorage'

export default function AppLayout() {
  const [collapsed, setCollapsed] = useLocalStorage('admission-sidebar-collapsed', false)
  const { pathname } = useLocation()
  const page = PAGES.find((item) => pathname === item.to)

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-slate-900">
      <Sidebar collapsed={collapsed} onToggleSidebar={() => setCollapsed(!collapsed)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header section={page?.label} onToggleSidebar={() => setCollapsed(!collapsed)} />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1480px]">
            {page && (
              <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">Valle Grande · Admisión Inteligente 360°</p>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[28px]">{page.label}</h1>
                  <p className="mt-1 max-w-3xl text-sm text-slate-500">{page.description}</p>
                </div>
                <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm xl:flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  Dataset activo: D3 · Colegios de procedencia
                </div>
              </div>
            )}
            <Outlet />
            <footer className="mt-10 border-t border-slate-200/80 pt-5 text-xs text-slate-400">
              Prototipo académico · Fuente analítica actual: 03_DIM_COLEGIOS_SINTETICOS.csv · Datos servidos por Spring Boot + Spark
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}
