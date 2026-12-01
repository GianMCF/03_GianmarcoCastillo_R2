import { useState } from 'react'
import { Bot, Send, Sparkles, Database, Info } from 'lucide-react'
import { useDashboardData } from '../../dashboard/hooks/useDashboardData'

const PRESETS = [
  '¿Qué provincia concentra más colegios?',
  '¿Cuál es la proporción de colegios públicos?',
  '¿Cómo se distribuyen los colegios por nivel geográfico?',
  '¿Qué información falta para analizar carreras y campañas?',
]
const number = (value) => Number(value ?? 0) || 0
const integer = (value) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 }).format(number(value))

function buildAnswer(question, data) {
  const q = question.toLowerCase()
  const provinces = data.provinces ?? []
  const sorted = [...provinces].sort((a, b) => number(b.n_registros) - number(a.n_registros))
  const totalWeight = provinces.reduce((sum, row) => sum + number(row.total_peso), 0)
  const publicWeight = provinces.reduce((sum, row) => sum + number(row.total_peso) * number(row.promedio_ponderado), 0)
  const publicRate = totalWeight ? publicWeight / totalWeight * 100 : 0
  const summary = data.summary ?? {}

  if (/carrera|postulante|vacante|campaña|promoci[oó]n|conversi[oó]n|ingresante/.test(q)) {
    return {
      title: 'La fuente actual no permite responder esa pregunta',
      text: 'El backend que se entregó para esta integración procesa el archivo 03_DIM_COLEGIOS_SINTETICOS.csv (D3). No expone tablas de postulantes, ingresantes, carreras, vacantes ni campañas. Para responder con evidencia habría que incorporar esas fuentes al pipeline y publicar sus indicadores Gold.',
      facts: ['Fuente disponible: colegios de procedencia', 'Dimensión publicada: provincia', 'No se estiman cifras faltantes ni se inventan conversiones'],
    }
  }
  if (/p[uú]blic|gesti[oó]n|privad|porcentaje/.test(q)) {
    return {
      title: 'Proporción de colegios de gestión pública',
      text: `En el conjunto de registros Gold, la proporción pública ponderada es ${publicRate.toLocaleString('es-PE', { maximumFractionDigits: 2 })}%. El cálculo pondera cada provincia con su total_peso y usa promedio_ponderado como proporción (0 a 1).`,
      facts: [`Peso agregado: ${integer(totalWeight)}`, `Indicador ponderado: ${publicRate.toLocaleString('es-PE', { maximumFractionDigits: 2 })}%`, 'Fuente: GOLD_COLEGIOS_POR_PROVINCIA'],
    }
  }
  if (/nivel|geogr[aá]fic|regi[oó]n|lima/.test(q)) {
    const regions = Object.entries(summary.por_nivel ?? {}).map(([label, value]) => `${label.replaceAll('_', ' ')}: ${integer(value)}`)
    return {
      title: 'Distribución por nivel geográfico',
      text: regions.length ? `El resumen Gold clasifica ${integer(summary.registros)} colegios en los niveles geográficos siguientes: ${regions.join('; ')}.` : 'El resumen actual no contiene la clasificación por nivel geográfico.',
      facts: regions.length ? regions : ['No se encontraron niveles en el resumen'],
    }
  }
  if (/provincia|concentra|mayor|m[aá]s colegio|origen/.test(q)) {
    const top = sorted[0]
    if (!top) return { title: 'No hay indicadores provinciales', text: 'Ejecuta primero la transformación Bronze → Silver → Gold para generar la tabla Gold.', facts: [] }
    const total = number(summary.registros) || provinces.reduce((sum, row) => sum + number(row.n_registros), 0)
    const share = total ? number(top.n_registros) / total * 100 : 0
    return {
      title: `Mayor concentración: ${top.dimension}`,
      text: `${top.dimension} es la provincia con más colegios en la tabla Gold, con ${integer(top.n_registros)} registros (${share.toLocaleString('es-PE', { maximumFractionDigits: 1 })}% del total reportado). El campo descripción del indicador corresponde al departamento.`,
      facts: [`Provincia: ${top.dimension}`, `Departamento: ${top.descripcion || 'No informado'}`, `Colegios: ${integer(top.n_registros)}`, `Dataset total: ${integer(total)}`],
    }
  }
  return {
    title: 'Puedo analizar la dimensión geográfica disponible',
    text: 'Prueba una pregunta sobre la provincia con más colegios, la proporción pública o la distribución por nivel geográfico. Las respuestas se calculan con la tabla Gold que entrega la API.',
    facts: ['No se usan datos de muestra', 'Las respuestas se basan en /api/resumen y /api/gold/COLEGIOS_POR_PROVINCIA'],
  }
}

export default function AnalystPage() {
  const { data, loading, error } = useDashboardData()
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [notice, setNotice] = useState('')

  function ask(value = question) {
    const text = value.trim()
    if (!text || !data) return
    const answer = buildAnswer(text, data)
    setMessages((current) => [...current, { question: text, answer }])
    setQuestion('')
    setNotice('')
  }

  return <div className="mx-auto max-w-5xl space-y-5">
    <section className="overflow-hidden rounded-[22px] bg-gradient-to-r from-[#172344] to-[#384996] p-6 text-white sm:p-8"><div className="flex items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10"><Bot size={25} /></span><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">Analista de datos · consultas guiadas</h2><span className="rounded-full bg-amber-300/15 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-amber-100">Prototipo</span></div><p className="mt-2 max-w-3xl text-xs leading-6 text-indigo-100/85">Escribe una pregunta en lenguaje natural. El módulo consulta los indicadores Gold reales y aplica reglas transparentes para explicar el resultado geográfico.</p></div></div></section>

    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <section className="panel flex min-h-[520px] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Sparkles size={17} /></span><div><h3 className="text-sm font-bold text-slate-800">Consulta sobre datos de admisión</h3><p className="text-[10px] text-slate-400">{loading ? 'Conectando con la API...' : error ? 'Fuente no disponible' : 'Fuente Gold disponible'}</p></div></div>
        <div className="flex-1 space-y-5 bg-slate-50/60 p-4 sm:p-5">
          {!messages.length && <div className="rounded-2xl border border-dashed border-indigo-200 bg-white p-5"><p className="text-sm font-bold text-slate-700">¿Qué deseas conocer?</p><p className="mt-1 text-xs leading-5 text-slate-500">Selecciona una consulta sugerida o escribe una pregunta relacionada con la procedencia geográfica.</p><div className="mt-4 flex flex-wrap gap-2">{PRESETS.map((preset) => <button key={preset} type="button" onClick={() => ask(preset)} disabled={loading || !data} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[11px] font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50">{preset}</button>)}</div></div>}
          {messages.map((message, index) => <div key={`${index}-${message.question}`} className="space-y-3"><div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-3 text-xs leading-5 text-white shadow-sm">{message.question}</div><div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center gap-2 text-indigo-700"><Bot size={15} /><span className="text-[11px] font-bold">{message.answer.title}</span></div><p className="mt-2 text-xs leading-6 text-slate-600">{message.answer.text}</p>{message.answer.facts?.length > 0 && <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">{message.answer.facts.map((fact) => <li key={fact} className="flex items-start gap-2 text-[10px] leading-4 text-slate-500"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />{fact}</li>)}</ul>}</div></div>)}
          {error && <p className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs text-rose-700">No se pudieron recuperar los datos: {error}</p>}
          {notice && <p className="text-[11px] text-amber-700">{notice}</p>}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); ask() }} className="flex gap-2 border-t border-slate-100 bg-white p-4"><input value={question} onChange={(event) => setQuestion(event.target.value)} disabled={loading || !data} placeholder="Ej.: ¿Qué provincia tiene más colegios?" className="field flex-1 text-xs" /><button type="submit" disabled={loading || !data || !question.trim()} className="btn-primary px-4"><Send size={15} /><span className="hidden sm:inline">Consultar</span></button></form>
      </section>

      <aside className="space-y-4"><div className="panel p-5"><div className="flex items-center gap-2"><Database size={16} className="text-indigo-600" /><h3 className="text-xs font-bold text-slate-800">Fuentes consultadas</h3></div><div className="mt-4 space-y-3"><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Resumen</p><p className="mt-1 break-all font-mono text-[10px] text-slate-600">GET /api/resumen</p></div><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Indicador Gold</p><p className="mt-1 break-all font-mono text-[10px] text-slate-600">GET /api/gold/COLEGIOS_POR_PROVINCIA</p></div></div></div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="flex items-center gap-2 text-amber-800"><Info size={15} /><p className="text-xs font-bold">Alcance técnico importante</p></div><p className="mt-2 text-[11px] leading-5 text-amber-900/80">El backend no incluye un endpoint de modelo generativo ni tablas de carreras, postulantes o campañas. Este asistente es un prototipo determinístico: responde con cálculos verificables y señala cuando la fuente no contiene la información. No simula una IA conectada.</p></div>
      </aside>
    </div>
  </div>
}
