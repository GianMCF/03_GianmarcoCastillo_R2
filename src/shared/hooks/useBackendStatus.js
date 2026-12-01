import { useEffect, useState } from 'react'
import { jobsApi } from '../../features/jobs/api/jobsApi'

export function useBackendStatus() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let active = true
    const check = async () => {
      try {
        await jobsApi.health()
        if (active) setStatus('online')
      } catch {
        if (active) setStatus('offline')
      }
    }
    check()
    const timer = window.setInterval(check, 15000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  return status
}
