import { useEffect, useState } from 'react'
import { authService } from '../services/auth.service'
import { setUnauthorizedHandler } from '../services/api'
import AuthContext from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(sessionStorage.getItem('daymark_access_token')))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    const clearSession = () => {
      authService.clearToken()
      setUser(null)
      setAuthError('Your session expired. Please sign in again.')
    }
    setUnauthorizedHandler(clearSession)

    if (!sessionStorage.getItem('daymark_access_token')) {
      return () => setUnauthorizedHandler(null)
    }

    authService.currentUser()
      .then(setUser)
      .catch(() => clearSession())
      .finally(() => setIsLoading(false))

    return () => setUnauthorizedHandler(null)
  }, [])

  async function login(credentials) {
    setAuthError('')
    const account = await authService.login(credentials)
    setUser(account)
    return account
  }

  async function register(details) {
    setAuthError('')
    const account = await authService.register(details)
    setUser(account)
    return account
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      authService.clearToken()
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, authError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
