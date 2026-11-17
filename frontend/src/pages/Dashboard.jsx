import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, CalendarDays, CheckCircle2, CircleDashed, Clock3, Plus, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import toast from 'react-hot-toast'
import TaskTable, { TaskLoadingRows } from '../components/tasks/TaskTable'
import TaskModal from '../components/tasks/TaskModal'
import { taskService } from '../services/task.service'
import { useAuth } from '../hooks/useAuth'

const emptyStats = { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 }

function MetricCard({ label, value, icon: Icon, tone, helper }) {
  return <article className={`stat-card ${tone || ''}`}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={16} /></span></div><strong>{value}<small>{helper}</small></strong></article>
}

function shortDate(value) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(value))
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const now = new Date().toISOString()
    Promise.all([
      taskService.list({ page: 1, limit: 1 }, controller.signal),
      taskService.list({ status: 'pending', page: 1, limit: 1 }, controller.signal),
      taskService.list({ status: 'in-progress', page: 1, limit: 1 }, controller.signal),
      taskService.list({ status: 'completed', page: 1, limit: 1 }, controller.signal),
      taskService.list({ status: 'pending', dueBefore: now, page: 1, limit: 1 }, controller.signal),
      taskService.list({ status: 'in-progress', dueBefore: now, page: 1, limit: 1 }, controller.signal),
      taskService.list({ status: 'pending', dueAfter: now, sortBy: 'dueDate', sortOrder: 'asc', page: 1, limit: 5 }, controller.signal),
      taskService.list({ status: 'in-progress', dueAfter: now, sortBy: 'dueDate', sortOrder: 'asc', page: 1, limit: 5 }, controller.signal),
      taskService.list({ sortBy: 'createdAt', sortOrder: 'desc', page: 1, limit: 6 }, controller.signal),
    ]).then(([all, pending, inProgress, completed, overduePending, overdueProgress, upcomingPending, upcomingProgress, recent]) => {
      const upcoming = [...upcomingPending.tasks, ...upcomingProgress.tasks]
        .sort((first, second) => new Date(first.dueDate) - new Date(second.dueDate))
        .slice(0, 5)
      setData({ stats: { total: all.meta.total, pending: pending.meta.total, inProgress: inProgress.meta.total, completed: completed.meta.total, overdue: overduePending.meta.total + overdueProgress.meta.total }, upcoming, recent: recent.tasks })
      setError('')
    }).catch((requestError) => {
      if (!controller.signal.aborted) setError(requestError.message)
    })
    return () => controller.abort()
  }, [retry])

  async function createTask(values) {
    setSaving(true)
    try {
      await taskService.create(values)
      toast.success('Task added to your list')
      setModalOpen(false)
      setRetry((key) => key + 1)
    } catch (requestError) {
      toast.error(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  const stats = data?.stats || emptyStats
  const chartData = [
    { name: 'Pending', tasks: stats.pending, fill: '#e5b951' },
    { name: 'In progress', tasks: stats.inProgress, fill: '#78a9bb' },
    { name: 'Completed', tasks: stats.completed, fill: '#6e9a6d' },
  ]
  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <main className="page-content">
      <section className="welcome-banner"><div className="welcome-copy"><div className="eyebrow">Your day, in focus</div><h1>Good to see you, {firstName}.</h1><p>A little progress adds up. Here’s where your attention is today.</p></div><div className="welcome-date"><span>Today</span><strong>{new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</strong></div></section>
      {error && <div className="auth-message" role="alert" style={{ marginTop: 16 }}>{error} <button type="button" className="button-quiet" onClick={() => setRetry((key) => key + 1)}>Try again</button></div>}
      <section className="stats-grid" aria-label="Task summary">
        <MetricCard label="Total tasks" value={data ? stats.total : '—'} icon={Activity} helper="in your space" />
        <MetricCard label="Completed" value={data ? stats.completed : '—'} icon={CheckCircle2} helper={stats.total ? `${Math.round((stats.completed / stats.total) * 100)}% of total` : 'ready to begin'} />
        <MetricCard label="Pending" value={data ? stats.pending : '—'} icon={CircleDashed} tone="sun" helper="to get started" />
        <MetricCard label="Overdue" value={data ? stats.overdue : '—'} icon={Clock3} tone="coral" helper="need a new date" />
      </section>
      <div className="dashboard-grid">
        <section className="surface"><header className="surface-header"><div><h2>Task momentum</h2><p>A quick view of your current workload</p></div><TrendingUp size={17} color="var(--forest)" /></header>
          <div className="surface-body chart-area" aria-label="Task status chart">
            {data ? <ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 10, right: 4, left: -20, bottom: 0 }}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip cursor={{ fill: 'var(--canvas)' }} contentStyle={{ borderRadius: 8, border: '1px solid var(--line)', background: 'var(--paper)', color: 'var(--ink)', fontSize: 11 }} /><Bar dataKey="tasks" name="Tasks" radius={[5, 5, 0, 0]}>{chartData.map((item) => <Cell key={item.name} fill={item.fill} />)}</Bar></BarChart></ResponsiveContainer> : <div className="skeleton skeleton-line" style={{ height: 170 }} />}
          </div>
        </section>
        <section className="surface"><header className="surface-header"><div><h2>Coming up</h2><p>Tasks with an upcoming due date</p></div><CalendarDays size={16} color="var(--muted)" /></header>
          <div className="surface-body">{!data ? <div className="skeleton skeleton-row" /> : data.upcoming.length ? <div className="recent-list">{data.upcoming.map((task) => <div className="recent-row" key={task._id}><span className={`task-marker ${task.status}`} /><div className="recent-row-copy"><strong>{task.title}</strong><span>Due {shortDate(task.dueDate)}</span></div><span className={`badge ${task.priority}`}>{task.priority}</span></div>)}</div> : <div className="empty-state" style={{ minHeight: 140 }}><CalendarDays size={20} /><strong>Nothing coming up</strong><p>Add a due date when you create a task.</p></div>}</div>
        </section>
        <section className="surface" style={{ gridColumn: '1 / -1' }}><header className="surface-header"><div><h2>Recently added</h2><p>Your latest tasks, ready when you are</p></div><Link className="button-quiet" to="/tasks">View all <span aria-hidden="true">→</span></Link></header>{data ? <TaskTable tasks={data.recent} compact /> : <TaskLoadingRows />}</section>
      </div>
      <button type="button" className="floating-add button-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> New task</button>
      {modalOpen && <TaskModal onClose={() => setModalOpen(false)} onSave={createTask} isSaving={saving} />}
    </main>
  )
}