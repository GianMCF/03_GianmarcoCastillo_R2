import { get, post } from '../../../shared/api/http'

const query = (values) => new URLSearchParams(values).toString()

export const jobsApi = {
  health: () => get('/v3/api-docs'),
  profile: (dataset = 'con-errores') => get(`/api/analisis?${query({ dataset })}`),
  transform: (dataset = 'con-errores', threshold = 0.1) =>
    post(`/api/jobs/transformacion?${query({ dataset, umbral: String(threshold) })}`),
  loadOracle: () => post('/api/jobs/carga-oracle'),
  readOracle: () => get('/api/jobs/lectura-oracle'),
  pipeline: (dataset = 'con-errores', threshold = 0.1) =>
    post(`/api/pipeline?${query({ dataset, umbral: String(threshold) })}`),
}
