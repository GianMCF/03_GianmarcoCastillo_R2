import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'

export class AppErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (!this.state.error) return this.props.children
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><div className="panel max-w-md p-7 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><AlertTriangle size={22} /></span><h1 className="mt-4 text-base font-bold text-slate-800">No se pudo mostrar esta pantalla</h1><p className="mt-2 break-words text-xs leading-5 text-slate-500">{this.state.error.message}</p><button onClick={() => window.location.reload()} className="btn-primary mt-5">Recargar aplicación</button></div></div>
  }
}
