import { get } from '../../../shared/api/http'

export const dashboardApi = {
  summary: () => get('/api/resumen'),
  provinces: () => get('/api/gold/COLEGIOS_POR_PROVINCIA'),
}
