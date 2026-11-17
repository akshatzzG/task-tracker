import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Tasks from '../pages/Tasks'
import { taskService } from '../services/task.service'

vi.mock('../services/task.service', () => ({
  taskService: {
    list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(),
  },
}))

const sampleTask = {
  _id: 'task-1', title: 'Review release notes', description: 'Final pass', status: 'pending', priority: 'high',
  dueDate: null, createdAt: '2026-10-10T12:00:00.000Z', updatedAt: '2026-10-10T12:00:00.000Z',
}

function renderTasks() {
  return render(<MemoryRouter><Tasks /></MemoryRouter>)
}

describe('task workspace', () => {
  beforeEach(() => {
    vi.useRealTimers()
    taskService.list.mockResolvedValue({ tasks: [sampleTask], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } })
    taskService.create.mockResolvedValue(sampleTask)
    taskService.update.mockResolvedValue({ ...sampleTask, status: 'completed' })
    taskService.remove.mockResolvedValue(undefined)
  })

  it('shows loading and then displays tasks from the API', async () => {
    taskService.list.mockImplementationOnce(() => new Promise((resolve) => setTimeout(() => resolve({ tasks: [sampleTask], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } }), 30)))
    renderTasks()
    expect(screen.getByRole('status', { name: /loading tasks/i })).toBeInTheDocument()
    expect(await screen.findByText('Review release notes')).toBeInTheDocument()
  })

  it('sends status and priority filters to the list endpoint', async () => {
    const user = userEvent.setup()
    renderTasks()
    await screen.findByText('Review release notes')
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'completed')
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'high')

    await waitFor(() => expect(taskService.list).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'completed', priority: 'high' }), expect.any(AbortSignal)))
  })

  it('creates a validated task from the dialog', async () => {
    const user = userEvent.setup()
    renderTasks()
    await screen.findByText('Review release notes')
    await user.click(screen.getByRole('button', { name: /new task/i }))
    await user.type(screen.getByLabelText('Title'), 'Prepare launch checklist')
    await user.click(screen.getByRole('button', { name: /create task/i }))

    await waitFor(() => expect(taskService.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Prepare launch checklist', status: 'pending', priority: 'medium' })))
  })

  it('updates a task and sends debounced title search to the API', async () => {
    const user = userEvent.setup()
    renderTasks()
    await screen.findByText('Review release notes')
    await user.click(screen.getByRole('button', { name: 'Edit Review release notes' }))
    const title = screen.getByLabelText('Title')
    await user.clear(title)
    await user.type(title, 'Updated release notes')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(taskService.update).toHaveBeenCalledWith('task-1', expect.objectContaining({ title: 'Updated release notes' })))
    await user.type(screen.getByLabelText('Search tasks'), 'launch')
    await waitFor(() => expect(taskService.list).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'launch' }), expect.any(AbortSignal)), { timeout: 2000 })
  })

  it('updates status through the task row control', async () => {
    const user = userEvent.setup()
    renderTasks()
    await screen.findByText('Review release notes')
    await user.selectOptions(screen.getByLabelText('Status for Review release notes'), 'completed')

    await waitFor(() => expect(taskService.update).toHaveBeenCalledWith('task-1', { status: 'completed' }))
  })

  it('confirms deletion before calling the API', async () => {
    const user = userEvent.setup()
    renderTasks()
    await screen.findByText('Review release notes')
    await user.click(screen.getByRole('button', { name: 'Delete Review release notes' }))
    const dialog = screen.getByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: /delete task/i }))

    await waitFor(() => expect(taskService.remove).toHaveBeenCalledWith('task-1'))
  })

  it('shows an empty state and a safe API error', async () => {
    taskService.list.mockResolvedValueOnce({ tasks: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } })
    const { unmount } = renderTasks()
    expect(await screen.findByText('No tasks here yet')).toBeInTheDocument()
    unmount()

    taskService.list.mockRejectedValueOnce(new Error('Unable to reach Daymark. Check your connection and try again.'))
    renderTasks()
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to reach Daymark')
  })
})