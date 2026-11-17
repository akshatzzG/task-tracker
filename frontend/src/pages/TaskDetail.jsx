import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Edit3 } from 'lucide-react'
import toast from 'react-hot-toast'
import TaskModal from '../components/tasks/TaskModal'
import { taskService } from '../services/task.service'

function formattedDate(value, options = {}) {
  return value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', ...options }).format(new Date(value)) : 'No due date'
}

export default function TaskDetail() {
  const { id } = useParams()
  const [task, setTask] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    taskService.get(id, controller.signal).then(setTask).catch((requestError) => {
      if (!controller.signal.aborted) setError(requestError.message)
    })
    return () => controller.abort()
  }, [id])

  async function save(changes) {
    try {
      const updated = await taskService.update(id, changes)
      setTask(updated)
      setEditing(false)
      toast.success('Task updated')
    } catch (requestError) {
      toast.error(requestError.message)
    }
  }

  if (error) return <main className="page-content"><div className="empty-state"><strong>Task unavailable</strong><p>{error}</p><Link className="button-secondary" to="/tasks">Back to tasks</Link></div></main>
  if (!task) return <main className="page-content"><div className="surface skeleton" style={{ height: 240 }} role="status" aria-label="Loading task" /></main>

  return (
    <main className="page-content">
      <header className="page-heading"><div><Link className="button-quiet" to="/tasks"><ArrowLeft size={14} /> All tasks</Link><div className="eyebrow" style={{ marginTop: 16 }}>Task details</div><h1>{task.title}</h1></div><button type="button" className="button-secondary" onClick={() => setEditing(true)}><Edit3 size={14} /> Edit task</button></header>
      <section className="surface" style={{ maxWidth: 760 }}><header className="surface-header"><div><h2>Overview</h2><p>Added {formattedDate(task.createdAt)}</p></div><span className={`badge ${task.status}`}>{task.status === 'in-progress' ? 'In progress' : task.status}</span></header>
        <div className="surface-body" style={{ display: 'grid', gap: 22 }}><div><div className="eyebrow">Description</div><p style={{ margin: 0, color: 'var(--muted)', fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{task.description || 'No description provided.'}</p></div><div className="modal-grid"><div><div className="eyebrow">Priority</div><span className={`badge ${task.priority}`}>{task.priority}</span></div><div><div className="eyebrow"><CalendarDays size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Due date</div><span style={{ fontSize: 12 }}>{formattedDate(task.dueDate, { timeStyle: 'short' })}</span></div></div></div>
      </section>
      {editing && <TaskModal task={task} onClose={() => setEditing(false)} onSave={save} />}
    </main>
  )
}