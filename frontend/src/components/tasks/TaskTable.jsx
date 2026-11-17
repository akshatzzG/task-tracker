import { Link } from 'react-router-dom'
import { CalendarClock, Edit3, Trash2 } from 'lucide-react'

function formatDate(value) {
  if (!value) return 'No due date'
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function StatusBadge({ value }) {
  const label = value === 'in-progress' ? 'In progress' : value[0].toUpperCase() + value.slice(1)
  return <span className={`badge ${value}`}>{label}</span>
}

export function TaskLoadingRows() {
  return <div aria-label="Loading tasks" role="status" className="surface-body">{Array.from({ length: 5 }, (_, index) => <div className="skeleton-row" key={index}><div className="skeleton skeleton-line" style={{ width: `${45 + (index % 3) * 13}%` }} /></div>)}</div>
}

export default function TaskTable({ tasks, onEdit, onDelete, onStatusChange, compact = false }) {
  if (!tasks.length) return <div className="empty-state"><CalendarClock size={23} /><strong>No tasks here yet</strong><p>Create a task or adjust your filters to see what’s on your list.</p></div>

  return (
    <div className="task-table-wrap">
      <table className="task-table">
        <thead><tr><th>Task</th><th>Status</th><th>Priority</th><th>Due date</th>{!compact && <th aria-label="Actions" />}</tr></thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td><Link to={`/tasks/${task._id}`}><span className="task-title">{task.title}</span><span className="task-description">{task.description || 'No description'}</span></Link></td>
              <td>{onStatusChange ? <label className="sr-only" htmlFor={`status-${task._id}`}>Status for {task.title}</label> : null}
                {onStatusChange ? <select id={`status-${task._id}`} className="row-status" value={task.status} onChange={(event) => onStatusChange(task, event.target.value)}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select> : <StatusBadge value={task.status} />}
              </td>
              <td><span className={`badge ${task.priority}`}>{task.priority[0].toUpperCase() + task.priority.slice(1)}</span></td>
              <td>{formatDate(task.dueDate)}</td>
              {!compact && <td><div className="task-actions"><button type="button" className="icon-button" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><Edit3 size={14} /></button><button type="button" className="icon-button" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}><Trash2 size={14} /></button></div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}