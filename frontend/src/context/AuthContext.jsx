import { createContext, useContext, useState, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rbac_user')) } catch { return null }
  })

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('rbac_token', data.token)
    localStorage.setItem('rbac_user', JSON.stringify(data))
    setUser(data)
    return data
  }, [])

  const signup = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/signup', { name, email, password })
    return data
  }, [])

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {})
    localStorage.removeItem('rbac_token')
    localStorage.removeItem('rbac_user')
    setUser(null)
  }, [])

  const hasPermission = useCallback((perm) => {
    return user?.permissions?.includes(perm) ?? false
  }, [user])

  const hasAnyPermission = useCallback((...perms) => {
    return perms.some(p => user?.permissions?.includes(p))
  }, [user])

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, hasPermission, hasAnyPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
