import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="error-page" role="status">Checking your session…</div>
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="error-page" role="status">Checking your session…</div>
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />
}