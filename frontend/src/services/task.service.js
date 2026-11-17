import api from './api'

export const taskService = {
  async list(params = {}, signal) {
    const { data } = await api.get('/tasks', { params, signal })
    return { tasks: data.data, meta: data.meta }
  },
  async get(id, signal) {
    const { data } = await api.get(`/tasks/${id}`, { signal })
    return data.data
  },
  async create(task) {
    const { data } = await api.post('/tasks', task)
    return data.data
  },
  async update(id, changes) {
    const { data } = await api.patch(`/tasks/${id}`, changes)
    return data.data
  },
  async remove(id) {
    await api.delete(`/tasks/${id}`)
  },
}