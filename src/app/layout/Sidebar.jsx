import { NavLink } from 'react-router'
import { ArrowUpRight, BookOpen, GraduationCap, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NAVIGATION, SWAGGER_PATH } from './navigation'
import { apiUrl } from '../../shared/api/http'

export default function Sidebar({ collapsed, onToggleSidebar }) {
  return (
    <aside className={`app-sidebar sticky top-0 flex h-screen shrink-0 flex-col bg-[#111a33] text-white transition-[width] duration-200 ${collapsed ? 'w-[76px]' : 'w-[264px]'}`}>
      <div className={`flex h-[76px] items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'gap-3 px-5'}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-cyan-400 text-[#101a35] shadow-lg shadow-indigo-950/30">
          <GraduationCap size={22} strokeWidth={2.2} />
        </span>
        {!collapsed && <div className="sidebar-wordmark min-w-0"><p className="truncate text-sm font-bold tracking-wide">VALLE GRANDE</p><p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-200/70">Admission intelligence</p></div>}
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
        {NAVIGATION.map((section) => (
          <section key={section.group}>
            {!collapsed && <p className="sidebar-group-label mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400/70">{section.group}</p>}
            <ul className="space-y-1">
              {section.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink to={to} title={collapsed ? label : undefined} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] transition-all ${collapsed ? 'justify-center' : ''} ${isActive ? 'bg-white text-[#17213e] shadow-lg shadow-black/10' : 'text-slate-300 hover:bg-white/8 hover:text-white'}`}>
                    <Icon className={`shrink-0 ${collapsed ? '' : ''}`} size={18} strokeWidth={1.9} />
                    {!collapsed && <span className="sidebar-link-label truncate font-semibold">{label}</span>}
                    {!collapsed && to === '/analista' && <span className="sidebar-beta ml-auto rounded-full bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700">BETA</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        <a href={apiUrl(SWAGGER_PATH)} target="_blank" rel="noreferrer" title="Abrir Swagger UI" className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/8 hover:text-white ${collapsed ? 'justify-center' : ''}`}>
          <BookOpen size={17} />
          {!collapsed && <><span className="sidebar-footer-label flex-1">API · Swagger</span><ArrowUpRight size={13} /></>}
        </a>
        <div className={`flex ${collapsed ? 'justify-center' : 'justify-end'}`}>
          <button type="button" onClick={onToggleSidebar} className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white" aria-label="Cambiar tamaño del menú">
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>
      </div>
    </aside>
  )
}
