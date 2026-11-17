import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Login from '../pages/Login'
import Register from '../pages/Register'
import { ProtectedRoute, PublicOnlyRoute } from '../routes/ProtectedRoute'
import { useAuth } from '../hooks/useAuth'

vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

function renderRoute(element, path = '/') {
  return render(<MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>)
}

describe('authentication screens', () => {
  beforeEach(() => useAuth.mockReset())

  it('submits valid login credentials and shows server errors', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Invalid email or password'))
    useAuth.mockReturnValue({ login, authError: '' })
    const user = userEvent.setup()
    renderRoute(<Login />)

    await user.type(screen.getByLabelText(/email address/i), 'person@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPassword123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(login).toHaveBeenCalledWith({ email: 'person@example.com', password: 'StrongPassword123' })
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('validates required login fields without making a request', async () => {
    const login = vi.fn()
    useAuth.mockReturnValue({ login, authError: '' })
    renderRoute(<Login />)
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('validates registration details before submitting', async () => {
    const register = vi.fn()
    useAuth.mockReturnValue({ register })
    renderRoute(<Register />)
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText('Name must be at least 2 characters')).toBeInTheDocument()
    expect(register).not.toHaveBeenCalled()
  })

  it('creates an account and follows the protected welcome flow', async () => {
    const register = vi.fn().mockResolvedValue({ name: 'Taylor Example', email: 'taylor@example.com' })
    useAuth.mockReturnValue({ register })
    const user = userEvent.setup()
    renderRoute(<Register />)

    await user.type(screen.getByLabelText('Your name'), 'Taylor Example')
    await user.type(screen.getByLabelText('Email address'), 'taylor@example.com')
    await user.type(screen.getByLabelText('Password'), 'StrongPassword123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => expect(register).toHaveBeenCalledWith({ name: 'Taylor Example', email: 'taylor@example.com', password: 'StrongPassword123' }))
  })
})

describe('route access', () => {
  beforeEach(() => useAuth.mockReset())

  it('redirects signed-out visitors away from protected pages', async () => {
    useAuth.mockReturnValue({ user: null, isLoading: false })
    render(<MemoryRouter initialEntries={['/private']}><Routes><Route element={<ProtectedRoute />}><Route path="/private" element={<p>Private workspace</p>} /></Route><Route path="/login" element={<p>Sign-in page</p>} /></Routes></MemoryRouter>)
    expect(await screen.findByText('Sign-in page')).toBeInTheDocument()
    expect(screen.queryByText('Private workspace')).not.toBeInTheDocument()
  })

  it('redirects signed-in visitors away from authentication pages', async () => {
    useAuth.mockReturnValue({ user: { name: 'Taylor' }, isLoading: false })
    render(<MemoryRouter initialEntries={['/login']}><Routes><Route element={<PublicOnlyRoute />}><Route path="/login" element={<p>Sign-in page</p>} /></Route><Route path="/dashboard" element={<p>Dashboard</p>} /></Routes></MemoryRouter>)
    await waitFor(() => expect(screen.getByText('Dashboard')).toBeInTheDocument())
    expect(screen.queryByText('Sign-in page')).not.toBeInTheDocument()
  })
})