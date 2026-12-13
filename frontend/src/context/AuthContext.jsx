import { createContext, useContext, useEffect, useState } from 'react'
import {
  clearToken,
  getMeApi,
  getToken,
  loginApi,
  registerApi,
  setToken,
} from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    async function restoreSession() {
      const token = getToken()
      if (!token) {
        setAuthLoading(false)
        return
      }

      try {
        const data = await getMeApi()
        setUser(data.user)
      } catch {
        clearToken()
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }

    restoreSession()
  }, [])

  async function login(email, password) {
    const data = await loginApi({ email, password })
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  async function register(name, email, password) {
    const data = await registerApi({ name, email, password })
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, authLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}