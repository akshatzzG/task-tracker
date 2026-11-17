import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ListFilter, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import TaskTable, { TaskLoadingRows } from '../components/tasks/TaskTable'
import TaskModal from '../components/tasks/TaskModal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { taskService } from '../services/task.service'
import { useTaskList } from '../hooks/useTaskList'

const PAGE_SIZE = 10

export default function Tasks() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get('search') || ''
  const searchTimer = useRef(null)
  const filters = {
    status: searchParams.get('status') || '', priority: searchParams.get('priority') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt', sortOrder: searchParams.get('sortOrder') || 'desc',
    page: Math.max(1, Number(searchParams.get('page')) || 1), search: urlSearch, limit: PAGE_SIZE,
  }
  const [modalTask, setModalTask] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const { tasks, meta, isLoading, error, reload } = useTaskList(filters)

  useEffect(() => () => window.clearTimeout(searchTimer.current), [urlSearch])

  function changeSearch(value) {
    window.clearTimeout(searchTimer.current)
    searchTimer.current = window.setTimeout(() => updateFilters({ search: value.trim() }), 300)
  }

  function updateFilters(changes) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      Object.entries(changes).forEach(([key, value]) => value ? next.set(key, String(value)) : next.delete(key))
      if (!('page' in changes)) next.delete('page')
      return next
    }, { replace: 'search' in changes })
  }

  function clearFilters() {
    window.clearTimeout(searchTimer.current)
    setSearchParams({}, { replace: true })
  }

  async function saveTask(values) {
    setIsSaving(true)
    try {
      if (modalTask) await taskService.update(modalTask._id, values)
      else await taskService.create(values)
      toast.success(modalTask ? 'Task updated' : 'Task created')
      setModalOpen(false)
      setModalTask(null)
      reload()
    } catch (requestError) {
      toast.error(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function updateStatus(task, status) {
    try {
      await taskService.update(task._id, { status })
      toast.success('Status updated')
      reload()
    } catch (requestError) {
      toast.error(requestError.message)
    }
  }

  async function deleteTask() {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await taskService.remove(deleteTarget._id)
      toast.success('Task deleted')
      setDeleteTarget(null)
      if (tasks.length === 1 && filters.page > 1) updateFilters({ page: filters.page - 1 })
      else reload()
    } catch (requestError) {
      toast.error(requestError.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const heading = filters.status === 'in-progress' ? 'In progress' : filters.status ? `${filters.status[0].toUpperCase()}${filters.status.slice(1)} tasks` : 'All tasks'
  const filtersActive = Boolean(filters.status || filters.priority || filters.search || filters.sortBy !== 'createdAt' || filters.sortOrder !== 'desc')

  return (
    <main className="page-content">
      <header className="page-heading"><div><div className="eyebrow">Your workspace</div><h1>{heading}</h1><p>Keep the next step visible and the rest in perspective.</p></div><button type="button" className="button-primary" onClick={() => { setModalTask(null); setModalOpen(true) }}><Plus size={15} /> New task</button></header>
      <section aria-label="Task filters"><div className="toolbar">
        <div className="field search-field"><label className="sr-only" htmlFor="task-search">Search tasks</label><input id="task-search" key={urlSearch} defaultValue={urlSearch} onChange={(event) => changeSearch(event.target.value)} placeholder="Search by title..." /></div>
        <div className="field"><label className="sr-only" htmlFor="filter-status">Filter by status</label><select id="filter-status" value={filters.status} onChange={(event) => updateFilters({ status: event.target.value })}><option value="">All statuses</option><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></div>
        <div className="field"><label className="sr-only" htmlFor="filter-priority">Filter by priority</label><select id="filter-priority" value={filters.priority} onChange={(event) => updateFilters({ priority: event.target.value })}><option value="">All priorities</option><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select></div>
        <div className="field"><label className="sr-only" htmlFor="sort-tasks">Sort tasks</label><select id="sort-tasks" value={`${filters.sortBy}:${filters.sortOrder}`} onChange={(event) => { const [sortBy, sortOrder] = event.target.value.split(':'); updateFilters({ sortBy, sortOrder }) }}><option value="createdAt:desc">Newest first</option><option value="createdAt:asc">Oldest first</option><option value="dueDate:asc">Due date, soonest</option><option value="dueDate:desc">Due date, latest</option></select></div>
        {filtersActive && <button type="button" className="button-quiet" onClick={clearFilters}><RotateCcw size={14} /> Clear</button>}
        <span className="task-count"><ListFilter size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />{isLoading ? 'Loading…' : `${meta.total} task${meta.total === 1 ? '' : 's'}`}</span>
      </div></section>
      {error && <div className="auth-message" role="alert">{error} <button type="button" className="button-quiet" onClick={reload}>Try again</button></div>}
      <section className="surface" aria-label="Task list">
        <div className="surface-header"><div><h2>Tasks</h2><p>Page {meta.page} of {Math.max(meta.totalPages, 1)}</p></div><SlidersHorizontal size={16} color="var(--muted)" /></div>
        {isLoading ? <TaskLoadingRows /> : <TaskTable tasks={tasks} onEdit={(task) => { setModalTask(task); setModalOpen(true) }} onDelete={setDeleteTarget} onStatusChange={updateStatus} />}
        <footer className="pagination"><span>Showing {meta.total ? (meta.page - 1) * meta.limit + 1 : 0}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}</span><div className="pagination-actions"><button type="button" className="button-secondary" disabled={meta.page <= 1 || isLoading} onClick={() => updateFilters({ page: meta.page - 1 })}>Previous</button><button type="button" className="button-secondary" disabled={meta.page >= meta.totalPages || isLoading} onClick={() => updateFilters({ page: meta.page + 1 })}>Next</button></div></footer>
      </section>
      {modalOpen && <TaskModal key={modalTask?._id || 'new'} task={modalTask} onClose={() => { setModalOpen(false); setModalTask(null) }} onSave={saveTask} isSaving={isSaving} />}
      {deleteTarget && <ConfirmDialog title="Delete this task?" message={`“${deleteTarget.title}” will be permanently removed from your workspace.`} onClose={() => setDeleteTarget(null)} onConfirm={deleteTask} isBusy={isDeleting} />}
    </main>
  )
}