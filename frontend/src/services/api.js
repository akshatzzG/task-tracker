import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

let unauthorizedHandler = () => {}

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('daymark_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401 && sessionStorage.getItem('daymark_access_token')) unauthorizedHandler()

    const message = error.response?.data?.message
      || (error.code === 'ECONNABORTED'
        ? 'The request took too long. Please try again.'
        : 'Unable to reach Daymark. Check your connection and try again.')
    return Promise.reject(Object.assign(new Error(message), {
      status,
      validationErrors: error.response?.data?.errors || [],
    }))
  },
)

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler || (() => {})
}

export default api