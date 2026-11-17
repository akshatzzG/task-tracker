import api from './api'

const TOKEN_KEY = 'daymark_access_token'

function saveToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

async function authenticate(path, credentials) {
  const { data } = await api.post(`/auth/${path}`, credentials)
  saveToken(data.data.accessToken)
  return data.data.user
}

export const authService = {
  login: (credentials) => authenticate('login', credentials),
  register: (details) => authenticate('register', details),
  async currentUser() {
    const { data } = await api.get('/auth/me')
    return data.data
  },
  async logout() {
    try {
      await api.post('/auth/logout')
    } finally {
      clearToken()
    }
  },
  clearToken,
}