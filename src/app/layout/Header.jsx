import { useEffect, useState } from 'react'
import { Bell, ChevronRight, Menu } from 'lucide-react'
import { useBackendStatus } from '../../shared/hooks/useBackendStatus'

export default function Header({ section, onToggleSidebar }) {
  const status = useBackendStatus()
  const [clock, setClock] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <header className="sticky top-0 z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onToggleSidebar} className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" aria-label="Mostrar u ocultar menú"><Menu size={19} /></button>
        <span className="h-5 w-px bg-slate-200" />
        <div className="flex min-w-0 items-center gap-2 text-sm"><span className="hidden text-slate-400 sm:inline">Panel</span><ChevronRight size={14} className="hidden text-slate-300 sm:inline" /><span className="truncate font-semibold text-slate-800">{section ?? 'Inicio'}</span></div>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-slate-700">{clock.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</p><p className="text-[10px] text-slate-400">Hora local</p></div>
        <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold ${status === 'online' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : status === 'checking' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${status === 'online' ? 'bg-emerald-500' : status === 'checking' ? 'animate-pulse bg-amber-500' : 'bg-rose-500'}`} />
          <span className="hidden sm:inline">{status === 'online' ? 'API conectada' : status === 'checking' ? 'Verificando API' : 'API desconectada'}</span>
          <span className="sm:hidden">{status === 'online' ? 'API' : status === 'checking' ? '...' : 'Offline'}</span>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-700"><Bell size={17} /></span>
      </div>
    </header>
  )
}
