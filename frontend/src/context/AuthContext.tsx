import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { api } from '../api'
import type { User } from '../types'

type AuthContextType = {
  user: User | null
  login: (email: string, password: string) => Promise<User>
  register: (payload: { full_name: string; email: string; phone?: string; password: string }) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const storedUser = (): User | null => {
  try {
    const raw = localStorage.getItem('travelvista_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(storedUser)

  const persist = (token: string, nextUser: User) => {
    localStorage.setItem('travelvista_token', token)
    localStorage.setItem('travelvista_user', JSON.stringify(nextUser))
    setUser(nextUser)
  }

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password })
    persist(data.access_token, data.user)
    return data.user as User
  }

  const register = async (payload: { full_name: string; email: string; phone?: string; password: string }) => {
    const { data } = await api.post('/auth/register', payload)
    persist(data.access_token, data.user)
    return data.user as User
  }

  const logout = () => {
    localStorage.removeItem('travelvista_token')
    localStorage.removeItem('travelvista_user')
    setUser(null)
  }

  const value = useMemo(() => ({ user, login, register, logout }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
