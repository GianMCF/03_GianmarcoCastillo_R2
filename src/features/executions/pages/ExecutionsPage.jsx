import { useState } from 'react'
import Card from '../../../shared/ui/Card'
import Notice from '../../../shared/ui/Notice'
import ExecutionDetail from '../components/ExecutionDetail'
import ExecutionStats from '../components/ExecutionStats'
import ExecutionTable from '../components/ExecutionTable'
import { useExecutions } from '../hooks/useExecutions'

export default function ExecutionsPage() {
  const { executions, error } = useExecutions()
  const [selectedId, setSelectedId] = useState(null)

  return (
    <div className="space-y-6">
      {error && <Notice tone="error">{error}</Notice>}
      <ExecutionStats executions={executions} />
      <Card title="Historial" subtitle="Se actualiza cada 3 segundos. Elija una fila para ver su resultado." flush>
        <ExecutionTable executions={executions} selectedId={selectedId} onSelect={setSelectedId} />
      </Card>
      {selectedId && <ExecutionDetail key={selectedId} id={selectedId} />}
    </div>
  )
}
