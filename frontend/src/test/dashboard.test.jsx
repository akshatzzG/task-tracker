import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from '../pages/Dashboard'
import { taskService } from '../services/task.service'
import { useAuth } from '../hooks/useAuth'

vi.mock('../services/task.service', () => ({ taskService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() } }))
vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))
vi.mock('recharts', () => ({
  Bar: ({ children }) => <div>{children}</div>, BarChart: ({ children }) => <div>{children}</div>, CartesianGrid: () => null,
  Cell: () => null, ResponsiveContainer: ({ children }) => <div>{children}</div>, Tooltip: () => null,
  XAxis: () => null, YAxis: () => null,
}))

describe('dashboard', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ user: { name: 'Taylor Example' } })
    taskService.list.mockImplementation(async (params) => {
      if (params.sortBy === 'createdAt' && params.limit === 6) return { tasks: [], meta: { total: 0 } }
      if (params.limit === 5) return { tasks: [], meta: { total: 0 } }
      const total = params.status === 'completed' ? 3 : params.status === 'pending' ? 2 : params.status === 'in-progress' ? 1 : 6
      return { tasks: [], meta: { total } }
    })
  })

  it('renders the welcome view and task statistics', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>)
    expect(await screen.findByText('Good to see you, Taylor.')).toBeInTheDocument()
    expect(screen.getByText('Total tasks')).toBeInTheDocument()
    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(screen.getByText('Overdue')).toBeInTheDocument()
    expect(taskService.list).toHaveBeenCalledWith(expect.objectContaining({ status: 'pending', dueBefore: expect.any(String) }), expect.any(AbortSignal))
  })
})