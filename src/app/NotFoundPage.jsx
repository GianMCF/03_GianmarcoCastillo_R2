import { Link } from 'react-router'
import { ArrowLeft, SearchX } from 'lucide-react'

export default function NotFoundPage() {
  return <div className="panel flex min-h-[360px] flex-col items-center justify-center px-6 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><SearchX size={25} /></span><p className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">404</p><h1 className="mt-1 text-sm font-bold text-slate-700">Página no encontrada</h1><p className="mt-2 text-xs text-slate-400">La sección solicitada no existe en esta versión del prototipo.</p><Link to="/dashboard" className="btn-primary mt-5"><ArrowLeft size={14} /> Volver al resumen</Link></div>
}
