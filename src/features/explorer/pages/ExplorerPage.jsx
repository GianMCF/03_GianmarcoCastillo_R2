import { useMemo, useState } from 'react'
import { Search, Download, Filter, MapPin, RefreshCw } from 'lucide-react'
import { useDashboardData } from '../../dashboard/hooks/useDashboardData'

const number = (value) => Number(value ?? 0) || 0
const formatNumber = (value) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 }).format(number(value))
const formatPercent = (value) => `${number(value).toLocaleString('es-PE', { maximumFractionDigits: 2 })}%`

export default function ExplorerPage() {
  const { data, loading, error, reload } = useDashboardData()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('colegios')
  const provinces = data?.provinces ?? []
  const filtered = useMemo(() => provinces
    .filter((row) => `${row.dimension} ${row.descripcion ?? ''}`.toLowerCase().includes(search.toLowerCase().trim()))
    .sort((a, b) => sort === 'publico' ? number(b.promedio_ponderado) - number(a.promedio_ponderado) : number(b.n_registros) - number(a.n_registros)), [provinces, search, sort])

  function exportCsv() {
    if (!filtered.length) return
    const columns = ['dimension', 'descripcion', 'n_registros', 'total_peso', 'promedio_ponderado', 'porcentaje', 'valor_maximo']
    const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
    const content = [columns.join(';'), ...filtered.map((row) => columns.map((column) => quote(row[column])).join(';'))].join('\n')
    const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'gold_colegios_por_provincia.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return <div className="space-y-5">
    <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700"><MapPin size={18} /></span><div><h2 className="text-sm font-bold text-slate-800">Dimensión geográfica</h2><p className="text-[11px] text-slate-400">Tabla Gold: COLEGIOS_POR_PROVINCIA</p></div></div></div><div className="flex flex-wrap gap-2"><button type="button" onClick={reload} className="btn-secondary"><RefreshCw size={14} /> Actualizar</button><button type="button" onClick={exportCsv} disabled={!filtered.length} className="btn-primary"><Download size={14} /> Exportar CSV</button></div></div>

    <div className="panel p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_230px]"><label className="relative block"><span className="sr-only">Buscar provincia</span><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por provincia o departamento..." /></label><label className="relative block"><span className="sr-only">Ordenar por</span><Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><select className="field pl-9" value={sort} onChange={(event) => setSort(event.target.value)}><option value="colegios">Mayor cantidad de colegios</option><option value="publico">Mayor proporción pública</option></select></label></div>
      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400"><span>{loading ? 'Consultando API...' : `${filtered.length} de ${provinces.length} provincias`}</span><span>Datos reales · endpoint Gold</span></div>
    </div>

    {loading ? <div className="panel flex h-52 items-center justify-center text-sm text-slate-400">Cargando filas...</div> : error ? <div className="panel p-6 text-center"><p className="text-sm font-semibold text-rose-700">No se pudo consultar la tabla Gold.</p><p className="mt-2 text-xs text-slate-500">{error}</p></div> : <div className="panel overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[720px]"><thead><tr><th className="table-head">#</th><th className="table-head">Provincia</th><th className="table-head">Departamento</th><th className="table-head text-right">Colegios</th><th className="table-head text-right">% pública</th><th className="table-head text-right">Promedio ponderado</th></tr></thead><tbody>{filtered.map((row, index) => <tr key={row.dimension} className="border-t border-slate-100 hover:bg-slate-50"><td className="table-cell text-slate-400">{String(index + 1).padStart(2, '0')}</td><td className="table-cell font-semibold text-slate-700">{row.dimension || '—'}</td><td className="table-cell">{row.descripcion || '—'}</td><td className="table-cell text-right font-semibold tabular-nums">{formatNumber(row.n_registros)}</td><td className="table-cell text-right"><span className="inline-flex rounded-lg bg-emerald-50 px-2.5 py-1 font-bold tabular-nums text-emerald-700">{formatPercent(number(row.promedio_ponderado) * 100)}</span></td><td className="table-cell text-right tabular-nums">{number(row.promedio_ponderado).toLocaleString('es-PE', { maximumFractionDigits: 2 })}</td></tr>)}</tbody></table></div>{!filtered.length && <div className="p-10 text-center text-xs text-slate-400">No hay provincias que coincidan con la búsqueda.</div>}</div>}

    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs leading-5 text-indigo-900"><strong>Cómo leer este indicador:</strong> la tabla agrupa los colegios de Silver por provincia. El campo <code className="rounded bg-white/70 px-1 py-0.5">promedio_ponderado</code> representa la proporción pública (0 a 1); se multiplica por 100 para mostrar el porcentaje. El dashboard consulta estas filas desde el backend, no desde datos de demostración.</div>
  </div>
}
