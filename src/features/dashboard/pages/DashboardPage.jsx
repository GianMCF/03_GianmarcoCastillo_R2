import { useMemo } from 'react'
import { Link } from 'react-router'
import { Activity, ArrowRight, Building2, MapPinned, Percent, RefreshCw, School, ShieldCheck, Sparkles } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useDashboardData } from '../hooks/useDashboardData'

const COLORS = ['#4f46e5', '#06b6d4', '#14b8a6', '#8b5cf6', '#f59e0b', '#94a3b8']
const number = (value) => Number(value ?? 0) || 0
const integer = (value) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 }).format(number(value))
const percent = (value) => `${number(value).toLocaleString('es-PE', { maximumFractionDigits: 1 })}%`

export default function DashboardPage() {
  const { data, loading, error, reload } = useDashboardData()

  const metrics = useMemo(() => {
    if (!data) return null
    const { summary, provinces } = data
    const total = number(summary.registros) || provinces.reduce((sum, row) => sum + number(row.n_registros), 0)
    const provinceCount = provinces.length
    const weightedTotal = provinces.reduce((sum, row) => sum + number(row.total_peso), 0)
    const publicWeight = provinces.reduce((sum, row) => sum + number(row.total_peso) * number(row.promedio_ponderado), 0)
    const publicRate = weightedTotal > 0 ? publicWeight / weightedTotal * 100 : 0
    const topProvince = [...provinces].sort((a, b) => number(b.n_registros) - number(a.n_registros))[0]
    const regions = Object.entries(summary.por_nivel ?? {}).map(([name, value]) => ({ name: name.replaceAll('_', ' '), value: number(value) }))
    const top = [...provinces].sort((a, b) => number(b.n_registros) - number(a.n_registros)).slice(0, 6)
    return { total, provinceCount, publicRate, topProvince, regions, top }
  }, [data])

  if (loading) return <LoadingState />
  if (error || !data || !metrics) return <EmptyState error={error} onRetry={reload} />

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#18264a] via-[#283b72] to-[#37469a] px-6 py-7 text-white shadow-xl shadow-indigo-950/10 sm:px-8 sm:py-8">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[36px] border-white/5" />
        <div className="absolute -bottom-24 right-40 h-56 w-56 rounded-full border-[28px] border-cyan-300/10" />
        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-100"><Sparkles size={12} /> Inteligencia basada en datos</div>
          <h2 className="max-w-2xl text-2xl font-bold leading-tight tracking-tight sm:text-[30px]">Conoce el origen geográfico de los colegios de procedencia.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100/85">Una vista consolidada de la dimensión D3, transformada mediante el flujo Bronze, Silver y Gold. Los indicadores se cargan directamente desde el backend.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/explorador" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-800 shadow-sm transition hover:bg-indigo-50">Explorar provincias <ArrowRight size={15} /></Link>
            <Link to="/procesamiento" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10">Ver procesos <Activity size={15} /></Link>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="text-sm font-bold text-slate-800">Indicadores principales</h3><p className="mt-1 text-xs text-slate-400">Calculados con los registros Gold disponibles</p></div>
        <button type="button" onClick={reload} className="btn-secondary"><RefreshCw size={14} /> Actualizar datos</button>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Colegios procesados" value={integer(metrics.total)} note="Filas publicadas en Gold detalle" icon={School} color="indigo" />
        <MetricCard label="Provincias" value={integer(metrics.provinceCount)} note="Dimensiones geográficas agregadas" icon={MapPinned} color="cyan" />
        <MetricCard label="Gestión pública" value={percent(metrics.publicRate)} note="Promedio ponderado del indicador" icon={Percent} color="emerald" />
        <MetricCard label="Provincia destacada" value={metrics.topProvince?.dimension ?? '—'} note={metrics.topProvince ? `${integer(metrics.topProvince.n_registros)} colegios registrados` : 'Sin registros publicados'} icon={Building2} color="violet" compact />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="panel p-5 sm:p-6">
          <div className="mb-5"><h3 className="panel-title">Colegios por provincia</h3><p className="panel-subtitle">Top de provincias según cantidad de colegios en Gold</p></div>
          {metrics.top.length ? <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%"><BarChart data={metrics.top} layout="vertical" margin={{ top: 4, right: 22, left: 8, bottom: 0 }}>
              <CartesianGrid stroke="#edf0f5" horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis type="category" dataKey="dimension" width={105} tickLine={false} axisLine={false} tick={{ fill: '#536078', fontSize: 11, fontWeight: 600 }} />
              <Tooltip cursor={{ fill: '#f5f6ff' }} formatter={(value) => [integer(value), 'Colegios']} contentStyle={{ border: '1px solid #e6eaf2', borderRadius: 12, fontSize: 11 }} />
              <Bar dataKey="n_registros" fill="#5965dc" radius={[0, 7, 7, 0]} barSize={20} />
            </BarChart></ResponsiveContainer>
          </div> : <NoChartData />}
        </div>

        <div className="panel p-5 sm:p-6">
          <div className="mb-2"><h3 className="panel-title">Distribución por nivel geográfico</h3><p className="panel-subtitle">Clasificación calculada en Gold detalle</p></div>
          {metrics.regions.length ? <>
            <div className="h-[218px] w-full"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={metrics.regions} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} stroke="none">{metrics.regions.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip formatter={(value) => [integer(value), 'Colegios']} contentStyle={{ border: '1px solid #e6eaf2', borderRadius: 12, fontSize: 11 }} /></PieChart></ResponsiveContainer></div>
            <div className="space-y-2">{metrics.regions.map((item, index) => <div key={item.name} className="flex items-center justify-between gap-3 text-xs"><span className="flex min-w-0 items-center gap-2 text-slate-500"><span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: COLORS[index % COLORS.length] }} /> <span className="truncate">{item.name}</span></span><span className="font-bold tabular-nums text-slate-700">{integer(item.value)}</span></div>)}</div>
          </> : <NoChartData />}
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6"><div><h3 className="panel-title">Indicador Gold · Colegios por provincia</h3><p className="panel-subtitle">Filas obtenidas desde /api/gold/COLEGIOS_POR_PROVINCIA</p></div><span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Fuente API</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] border-collapse"><thead><tr><th className="table-head">Provincia</th><th className="table-head">Departamento</th><th className="table-head text-right">N.º colegios</th><th className="table-head text-right">Gestión pública</th><th className="table-head text-right">Peso total</th></tr></thead><tbody>{[...data.provinces].sort((a, b) => number(b.n_registros) - number(a.n_registros)).map((row) => <tr key={row.dimension} className="border-t border-slate-100 transition hover:bg-slate-50/80"><td className="table-cell font-semibold text-slate-700">{row.dimension}</td><td className="table-cell">{row.descripcion || '—'}</td><td className="table-cell text-right font-semibold tabular-nums">{integer(row.n_registros)}</td><td className="table-cell text-right tabular-nums">{percent(number(row.promedio_ponderado) * 100)}</td><td className="table-cell text-right tabular-nums">{number(row.total_peso).toLocaleString('es-PE', { maximumFractionDigits: 2 })}</td></tr>)}</tbody></table></div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <InfoCard icon={ShieldCheck} title="Trazabilidad de datos" text="El backend publica el indicador provincial después de ejecutar las etapas de transformación y la puerta de calidad. Consulta el resultado más reciente disponible." />
        <InfoCard icon={Activity} title="Alcance de esta versión" text="El proyecto adjunto contiene el dataset D3 de colegios. Los indicadores de postulantes, carreras, vacantes y campañas requieren integrar las otras fuentes del reto." />
      </section>
    </div>
  )
}

function MetricCard({ label, value, note, icon: Icon, color, compact }) {
  const palette = { indigo: 'bg-indigo-50 text-indigo-600', cyan: 'bg-cyan-50 text-cyan-700', emerald: 'bg-emerald-50 text-emerald-700', violet: 'bg-violet-50 text-violet-700' }
  return <div className="kpi-card"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[11px] font-semibold text-slate-400">{label}</p><p className={`mt-3 truncate font-bold tracking-tight text-slate-900 ${compact ? 'text-xl' : 'text-[28px]'}`}>{value}</p></div><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${palette[color]}`}><Icon size={19} /></span></div><p className="mt-2 text-[10px] leading-4 text-slate-400">{note}</p></div>
}
function InfoCard({ icon: Icon, title, text }) { return <div className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={17} /></span><div><h4 className="text-xs font-bold text-slate-700">{title}</h4><p className="mt-1.5 text-[11px] leading-5 text-slate-500">{text}</p></div></div> }
function NoChartData() { return <div className="flex h-56 items-center justify-center text-xs text-slate-400">No hay filas para visualizar.</div> }
function LoadingState() { return <div className="panel flex min-h-[360px] items-center justify-center"><div className="text-center"><span className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600" /><p className="mt-4 text-sm font-semibold text-slate-700">Consultando resultados Gold...</p><p className="mt-1 text-xs text-slate-400">Leyendo el resumen y el indicador por provincia</p></div></div> }
function EmptyState({ error, onRetry }) { const notReady = /Aún no existe|No existe|404|NOT_FOUND/i.test(error ?? ''); return <div className="panel flex min-h-[380px] flex-col items-center justify-center px-6 py-10 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><DatabaseIcon /></span><h2 className="mt-5 text-lg font-bold text-slate-800">{notReady ? 'Todavía no hay resultados Gold' : 'No se pudieron cargar los indicadores'}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">{notReady ? 'Ejecuta primero el perfilado y la transformación Bronze → Silver → Gold desde Procesamiento. Cuando termine correctamente, los indicadores aparecerán aquí.' : error || 'Verifica que el backend Spring Boot esté iniciado y que el proxy apunte al puerto 8080.'}</p><div className="mt-5 flex flex-wrap justify-center gap-2"><Link to="/procesamiento" className="btn-primary">Ir a procesamiento <ArrowRight size={14} /></Link><button type="button" onClick={onRetry} className="btn-secondary"><RefreshCw size={14} /> Reintentar</button></div><p className="mt-5 max-w-xl text-[10px] leading-5 text-slate-400">Este dashboard no inventa cifras de carreras, postulantes o campañas: el backend entregado procesa actualmente el archivo de colegios de procedencia D3.</p></div> }
function DatabaseIcon() { return <Building2 size={25} /> }
