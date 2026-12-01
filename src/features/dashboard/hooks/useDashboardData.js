import { useCallback, useEffect, useState } from 'react'
import { dashboardApi } from '../api/dashboardApi'

function normalizeRow(row) {
  return Object.fromEntries(Object.entries(row ?? {}).map(([key, value]) => [key.toLowerCase(), value]))
}

export function useDashboardData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    const [summaryResult, provincesResult] = await Promise.allSettled([
      dashboardApi.summary(),
      dashboardApi.provinces(),
    ])

    const errors = [summaryResult, provincesResult]
      .filter((result) => result.status === 'rejected')
      .map((result) => result.reason?.message ?? 'No fue posible leer el resultado analítico.')

    if (summaryResult.status === 'fulfilled' && provincesResult.status === 'fulfilled') {
      setData({
        summary: summaryResult.value ?? {},
        provinces: Array.isArray(provincesResult.value) ? provincesResult.value.map(normalizeRow) : [],
      })
    } else {
      setData(null)
      setError(errors.join(' · '))
    }
    setLoading(false)
  }, [])

  useEffect(() => { reload() }, [reload])

  return { data, loading, error, reload }
}
