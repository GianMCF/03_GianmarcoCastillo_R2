import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ClipboardCheck, Database, ShieldCheck, XCircle } from 'lucide-react'
import { qualityApi } from '../api/qualityApi'

const rules = [
  { title: 'Completitud', detail: 'Los campos obligatorios no deben ser nulos, vacíos ni contener solo espacios.', fields: 'id_colegio, nombre_colegio, código modular, gestión, distrito y provincia' },
  { title: 'Validez', detail: 'Valores dentro de los catálogos y formatos definidos para el dataset.', fields: 'tipo_gestion: Público / Privado; formatos y rangos permitidos' },
  { title: 'Unicidad', detail: 'El identificador del colegio debe aparecer una sola vez.', fields: 'Clave: id_colegio' },
  { title: 'Consistencia', detail: 'El código modular simulado debe corresponder al identificador del colegio.', fields: 'COL0007 → SIM0000007' },
]

export default function QualityPage() {
  const [dataset, setDataset] = useState('con-errores')
  const [threshold, setThreshold] = useState('0.10')
  const [busy, setBusy] = useState(false)
  const [response, setResponse] = useState(null)
  const [error, setError] = useState('')

  async function evaluate() {
    setBusy(true); setError(''); setResponse(null)
    try { setResponse(await qualityApi.evaluate(dataset, Number(threshold))) }
    catch (problem) { setError(problem.message || 'No se pudo ejecutar la validación.') }
    finally { setBusy(false) }
  }

  const result = response?.result ?? {}
  const received = Number(result.received ?? 0)
  const accepted = Number(result.accepted ?? 0)
  const rejected = Number(result.rejected ?? 0)
  const ratio = Number(result.rejectedRatio ?? 0) * 100
  const published = result.published ?? response?.estado === 'COMPLETADO'

  return <div className="space-y-6">
    <section className="panel p-5 sm:p-6"><div className="flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck size={20} /></span><div><h2 className="text-sm font-bold text-slate-800">Reglas de calidad del dataset D3</h2><p className="mt-1 max-w-3xl text-[11px] leading-5 text-slate-500">Estas son las reglas definidas en el contrato y README del backend. La evaluación ejecuta de nuevo la transformación Spark y muestra los contadores devueltos por el endpoint.</p></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{rules.map((rule, index) => <div key={rule.title} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"><div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white text-[10px] font-bold text-indigo-600 shadow-sm">0{index + 1}</span><h3 className="text-xs font-bold text-slate-800">{rule.title}</h3></div><p className="mt-2 text-[11px] leading-5 text-slate-600">{rule.detail}</p><p className="mt-2 text-[10px] text-slate-400">{rule.fields}</p></div>)}</div>
    </section>

    <section className="panel p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-bold text-slate-800">Ejecutar control de calidad</h2><p className="mt-1 text-[11px] text-slate-400">POST /api/jobs/transformacion</p></div><span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">Umbral configurable</span></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end"><label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-500">Dataset</span><select className="field text-xs" value={dataset} onChange={(event) => setDataset(event.target.value)} disabled={busy}><option value="con-errores">con-errores</option><option value="limpio">limpio</option></select></label><label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-500">Tolerancia</span><input className="field text-xs" type="number" min="0" max="1" step="0.01" value={threshold} onChange={(event) => setThreshold(event.target.value)} disabled={busy} /></label><button type="button" onClick={evaluate} disabled={busy || !Number.isFinite(Number(threshold)) || Number(threshold) < 0 || Number(threshold) > 1} className="btn-primary">{busy ? 'Evaluando con Spark...' : 'Evaluar calidad'} <ClipboardCheck size={14} /></button></div>
      {error && <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs text-rose-700"><XCircle size={15} className="mt-0.5 shrink-0" />{error}</div>}
    </section>

    {response && <section className="space-y-4">
      <div className={`flex items-start gap-3 rounded-2xl border p-4 ${published ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>{published ? <CheckCircle2 className="mt-0.5 text-emerald-700" size={19} /> : <AlertTriangle className="mt-0.5 text-amber-700" size={19} />}<div><h3 className={`text-sm font-bold ${published ? 'text-emerald-800' : 'text-amber-800'}`}>{published ? 'La respuesta indica que Gold fue publicado' : 'Lote no publicado o ejecución con observaciones'}</h3><p className={`mt-1 text-[11px] leading-5 ${published ? 'text-emerald-800/80' : 'text-amber-800/80'}`}>{result.published != null ? `La API informa published=${String(result.published)}. Rechazo: ${ratio.toFixed(2)}%; tolerancia: ${(Number(result.maxRejectedRatio ?? threshold) * 100).toFixed(2)}%.` : `Estado de la operación: ${response.estado ?? 'sin estado'}. Abre el JSON para revisar el detalle.`}</p></div></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><QualityMetric label="Filas recibidas" value={received} icon={Database} /><QualityMetric label="Filas aceptadas" value={accepted} icon={CheckCircle2} /><QualityMetric label="Filas rechazadas" value={rejected} icon={XCircle} /><QualityMetric label="Tasa de rechazo" value={`${ratio.toFixed(2)}%`} icon={AlertTriangle} /></div>
      <details className="panel overflow-hidden"><summary className="cursor-pointer px-5 py-4 text-xs font-bold text-indigo-700">Ver respuesta técnica de transformación</summary><pre className="max-h-[360px] overflow-auto bg-[#111a33] p-5 text-[10px] leading-5 text-indigo-100">{JSON.stringify(response, null, 2)}</pre></details>
    </section>}

    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-[11px] leading-5 text-slate-500"><strong className="text-slate-700">Límite de la API:</strong> actualmente el backend devuelve el resumen de conteos de la transformación, pero no expone endpoints para descargar el archivo de cuarentena, el perfil columnar completo o el detalle de cada regla. Esta pantalla no inventa esos datos; presenta el resultado que realmente devuelve la API.</div>
  </div>
}

function QualityMetric({ label, value, icon: Icon }) { return <div className="kpi-card"><div className="flex items-center justify-between"><p className="text-[11px] font-semibold text-slate-400">{label}</p><Icon size={16} className="text-indigo-500" /></div><p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">{typeof value === 'number' ? new Intl.NumberFormat('es-PE').format(value) : value}</p></div> }
