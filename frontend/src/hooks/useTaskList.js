import { useEffect, useState } from 'react'
import { taskService } from '../services/task.service'

export function useTaskList(filters) {
  const [requestState, setRequestState] = useState({
    query: null,
    result: { tasks: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } },
    isLoading: true,
    error: '',
  })
  const [reloadKey, setReloadKey] = useState(0)
  const query = JSON.stringify(filters)

  useEffect(() => {
    const controller = new AbortController()
    taskService.list(JSON.parse(query), controller.signal)
      .then((result) => setRequestState({ query, result, isLoading: false, error: '' }))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError' && !controller.signal.aborted) {
          setRequestState((current) => ({ ...current, query, isLoading: false, error: requestError.message }))
        }
      })
    return () => controller.abort()
  }, [query, reloadKey])

  const isCurrentQuery = requestState.query === query
  return {
    ...(isCurrentQuery ? requestState.result : { tasks: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
    isLoading: !isCurrentQuery || requestState.isLoading,
    error: isCurrentQuery ? requestState.error : '',
    reload: () => setReloadKey((key) => key + 1),
  }
}