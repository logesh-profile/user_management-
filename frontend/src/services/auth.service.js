import api from './api'

const authService = {
  async register(data) {
    const res = await api.post('/auth/register', data)
    if (res.data.accessToken) localStorage.setItem('accessToken', res.data.accessToken)
    return res.data
  },

  async login(data) {
    const res = await api.post('/auth/login', data)
    if (res.data.accessToken) localStorage.setItem('accessToken', res.data.accessToken)
    return res.data
  },

  async logout() {
    await api.post('/auth/logout')
    localStorage.removeItem('accessToken')
  },

  async getMe() {
    const res = await api.get('/auth/me')
    return res.data.user
  },
}

export default authService