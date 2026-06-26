import api from './api'

const userService = {
  async getProfile() {
    const res = await api.get('/users/profile')
    return res.data.user
  },
  async updateProfile(data) {
    const res = await api.put('/users/profile', data)
    return res.data.user
  },
  async changePassword(data) {
    const res = await api.put('/users/change-password', data)
    return res.data
  },

  // Admin
  async getAllUsers(params = {}) {
    const res = await api.get('/admin/users', { params })
    return res.data
  },
  async getStats() {
    const res = await api.get('/admin/stats')
    return res.data.stats
  },
  async getActiveUsers() {
    const res = await api.get('/admin/active-users')
    return res.data
  },
  async getLoginHistory(id) {
    const res = await api.get(`/admin/users/${id}/history`)
    return res.data.user
  },
  async getUserById(id) {
    const res = await api.get(`/admin/users/${id}`)
    return res.data.user
  },
  async updateUser(id, data) {
    const res = await api.put(`/admin/users/${id}`, data)
    return res.data.user
  },
  async deleteUser(id) {
    const res = await api.delete(`/admin/users/${id}`)
    return res.data
  },
}

export default userService