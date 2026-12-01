const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalized}`
}

export async function request(path, options = {}) {
  let response
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('No se pudo conectar con la API. Comprueba que Spring Boot esté ejecutándose en el puerto 8080.')
  }

  const contentType = response.headers.get('content-type') ?? ''
  let payload = null
  if (response.status !== 204) {
    const raw = await response.text()
    if (raw) {
      try {
        payload = contentType.includes('json') ? JSON.parse(raw) : raw
      } catch {
        payload = raw
      }
    }
  }

  if (!response.ok) {
    const detail = typeof payload === 'string'
      ? payload
      : payload?.detail ?? payload?.message ?? payload?.title ?? `Error HTTP ${response.status}`
    throw new Error(detail)
  }

  return payload
}

export function get(path) {
  return request(path)
}

export function post(path) {
  return request(path, { method: 'POST' })
}
