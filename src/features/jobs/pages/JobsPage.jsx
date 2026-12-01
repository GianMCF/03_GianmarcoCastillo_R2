import { useState } from 'react'
import { Activity, BarChart3, CheckCircle2, ChevronRight, Database, FileSearch, Play, RefreshCw, Server, UploadCloud, Workflow, XCircle } from 'lucide-react'
import { jobsApi } from '../api/jobsApi'

const OPERATIONS = [
  { key: 'profile', title: 'Perfilado de datos', stage: 'Diagnóstico', description: 'Explora columnas, tipos, valores vacíos, duplicados y patrones del CSV.', method: 'GET', endpoint: '/api/analisis', icon: FileSearch },
  { key: 'transform', title: 'Transformación Medallion', stage: 'Bronze → Silver → Gold', description: 'Valida el lote, separa observaciones y calcula los indicadores Gold.', method: 'POST', endpoint: '/api/jobs/transformacion', icon: Workflow },
  { key: 'load', title: 'Carga a Oracle', stage: 'Persistencia', description: 'Inserta o actualiza las tablas Silver y Gold en Oracle.', method: 'POST', endpoint: '/api/jobs/carga-oracle', icon: UploadCloud },
  { key: 'read', title: 'Lectura de Oracle', stage: 'Verificación', description: 'Lee desde Oracle para verificar el resultado persistido.', method: 'GET', endpoint: '/api/jobs/lectura-oracle', icon: Database },
]

export default function JobsPage() {
  const [dataset, setDataset] = useState('con-errores')
  const [threshold, setThreshold] = useState('0.10')
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [finishedAt, setFinishedAt] = useState('')

  async function execute(key) {
    setBusy(key)
    setError('')
    setResult(null)
    try {
      let payload
      if (key === 'profile') payload = await jobsApi.profile(dataset)
      else if (key === 'transform') payload = await jobsApi.transform(dataset, Number(threshold))
      else if (key === 'load') payload = await jobsApi.loadOracle()
      else if (key === 'read') payload = await jobsApi.readOracle()
      else payload = await jobsApi.pipeline(dataset, Number(threshold))
      setResult({ key, payload })
      setFinishedAt(new Date().toLocaleString('es-PE'))
    } catch (problem) {
      setError(problem.message || 'La operación no pudo completarse.')
    } finally {
      setBusy('')
    }
  }

  return <div className="space-y-6">
    <section className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Server size={18} /></span><div><h2 className="text-sm font-bold text-slate-800">Parámetros de ejecución</h2><p className="text-[11px] text-slate-400">Valores enviados como query params a la API Spring Boot</p></div></div></div><span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">Puerto API: 8080</span></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-[11px] font-bold text-slate-600">Dataset de entrada</span><select className="field text-xs" value={dataset} onChange={(event) => setDataset(event.target.value)} disabled={Boolean(busy)}><option value="con-errores">con-errores · datos con problemas de calidad</option><option value="limpio">limpio · archivo original limpio</option></select><span className="mt-1.5 block text-[10px] leading-4 text-slate-400">Carpetas disponibles en data/ del backend.</span></label><label className="block"><span className="mb-1.5 block text-[11px] font-bold text-slate-600">Umbral máximo de rechazo</span><div className="flex items-center gap-3"><input type="number" className="field max-w-40 text-xs" min="0" max="1" step="0.01" value={threshold} onChange={(event) => setThreshold(event.target.value)} disabled={Boolean(busy)} /><span className="text-xs text-slate-500">{(Number(threshold || 0) * 100).toLocaleString('es-PE', { maximumFractionDigits: 1 })}%</span></div><span className="mt-1.5 block text-[10px] leading-4 text-slate-400">Valor entre 0 y 1. El backend decide si publica Gold.</span></label></div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><div><p className="text-xs font-bold text-slate-700">Ejecutar flujo completo</p><p className="mt-1 text-[10px] text-slate-400">Perfilado → Transformación → Carga Oracle → Lectura Oracle</p></div><button type="button" onClick={() => execute('pipeline')} disabled={Boolean(busy) || !Number.isFinite(Number(threshold)) || Number(threshold) < 0 || Number(threshold) > 1} className="btn-primary"><Play size={14} />{busy === 'pipeline' ? 'Ejecutando pipeline...' : 'Ejecutar pipeline completo'}</button></div>
    </section>

    <section><div className="mb-3"><h3 className="text-sm font-bold text-slate-800">Operaciones individuales</h3><p className="mt-1 text-xs text-slate-400">Cada acción llama directamente al endpoint correspondiente.</p></div><div className="grid gap-3 md:grid-cols-2">{OPERATIONS.map(({ key, title, stage, description, method, endpoint, icon: Icon }) => <article key={key} className="panel p-5"><div className="flex items-start justify-between gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-indigo-600"><Icon size={19} /></span><span className={`rounded-md px-2 py-1 font-mono text-[9px] font-bold ${method === 'POST' ? 'bg-violet-50 text-violet-700' : 'bg-cyan-50 text-cyan-700'}`}>{method}</span></div><p className="mt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-600">{stage}</p><h4 className="mt-1 text-sm font-bold text-slate-800">{title}</h4><p className="mt-2 min-h-10 text-[11px] leading-5 text-slate-500">{description}</p><code className="mt-3 block overflow-hidden text-ellipsis rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-500">{endpoint}</code><button type="button" onClick={() => execute(key)} disabled={Boolean(busy)} className="btn-secondary mt-4 w-full">{busy === key ? <><RefreshCw size={13} className="animate-spin" /> Ejecutando...</> : <>Ejecutar operación <ChevronRight size={14} /></>}</button></article>)}</div></section>

    {error && <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800"><XCircle size={18} className="mt-0.5 shrink-0" /><div><p className="text-xs font-bold">La API devolvió un error</p><p className="mt-1 whitespace-pre-wrap text-[11px] leading-5">{error}</p><p className="mt-2 text-[10px] text-rose-700/80">Revisa los logs del backend y que los JAR de Spark estén compilados.</p></div></div>}
    {result && <ExecutionResult result={result} finishedAt={finishedAt} />}
  </div>
}

function ExecutionResult({ result, finishedAt }) {
  const isPipeline = result.key === 'pipeline'
  const payload = result.payload ?? {}
  const stages = isPipeline ? Object.entries(payload) : [[payload.jobId || result.key, payload]]
  const allOk = stages.every(([, value]) => ['COMPLETADO', 'PUBLICADO', 'SUCCEEDED'].includes(String(value?.estado ?? '').toUpperCase()) || value?.exitCode === 0)
  return <section className="panel overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><div className="flex items-center gap-2">{allOk ? <CheckCircle2 className="text-emerald-600" size={18} /> : <Activity className="text-amber-600" size={18} />}<div><h3 className="text-sm font-bold text-slate-800">Respuesta recibida del backend</h3><p className="text-[10px] text-slate-400">{finishedAt}</p></div></div><span className={`rounded-full px-3 py-1 text-[10px] font-bold ${allOk ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{allOk ? 'Operación completada' : 'Revisar resultado'}</span></div>
    <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">{stages.map(([key, value]) => <div key={key} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"><p className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-400">{key.replaceAll('_', ' ')}</p><p className="mt-2 text-xs font-bold text-slate-800">{value?.job || value?.estado || (value?.published ? 'Publicado' : value?.result ? 'Resultado disponible' : 'Sin estado')}</p>{value?.durationMs != null && <p className="mt-1 text-[10px] text-slate-400">{(Number(value.durationMs) / 1000).toFixed(1)} s</p>}</div>)}</div>
    <details className="border-t border-slate-100"><summary className="cursor-pointer px-5 py-3 text-[11px] font-bold text-indigo-700 hover:bg-slate-50">Ver respuesta JSON completa</summary><pre className="max-h-[420px] overflow-auto bg-[#111a33] p-5 text-[10px] leading-5 text-indigo-100">{JSON.stringify(payload, null, 2)}</pre></details>
  </section>
}
