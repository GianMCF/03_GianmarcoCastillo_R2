import { Activity, Bot, ChartNoAxesCombined, Database, ShieldCheck } from 'lucide-react'

export const NAVIGATION = [
  {
    group: 'Admisión inteligente',
    items: [
      { to: '/dashboard', label: 'Resumen ejecutivo', description: 'Indicadores disponibles del dataset de colegios', icon: ChartNoAxesCombined },
      { to: '/explorador', label: 'Explorar datos', description: 'Distribución geográfica de colegios', icon: Database },
      { to: '/analista', label: 'Analista de datos', description: 'Consultas transparentes sobre resultados Gold', icon: Bot },
    ],
  },
  {
    group: 'Plataforma de datos',
    items: [
      { to: '/procesamiento', label: 'Procesamiento', description: 'Perfilado, Medallion y Oracle', icon: Activity },
      { to: '/calidad', label: 'Calidad de datos', description: 'Resultado de reglas y puerta de calidad', icon: ShieldCheck },
    ],
  },
]

export const PAGES = NAVIGATION.flatMap((section) => section.items)
export const SWAGGER_PATH = '/swagger-ui.html'
