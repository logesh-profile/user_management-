import { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/auth.service'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) { setLoading(false); return }

    authService.getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('accessToken'))
      .finally(() => setLoading(false))
  }, [])

  const login = async (credentials) => {
    const data = await authService.login(credentials)
    setUser(data.user)
    return data  // returns { user, profileComplete, accessToken }
  }

  const register = async (credentials) => {
    const data = await authService.register(credentials)
    setUser(data.user)
    return data  // returns { user, profileComplete, accessToken }
  }

  const loginWithToken = async (token) => {
    localStorage.setItem('accessToken', token)
    const user = await authService.getMe()
    setUser(user)
    return user
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  const refreshUser = async () => {
    const user = await authService.getMe()
    setUser(user)
    return user
  }

  const isAdmin = user?.role?.name === 'admin'
  const isMod   = user?.role?.name === 'moderator'

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, register, logout,
      loginWithToken, refreshUser,
      isAdmin, isMod,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}