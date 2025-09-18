import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

type User = {
  id: number
  username: string
  email: string
}

type AuthContextValue = {
  isAuthenticated: boolean
  user: User | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  token: string | null
  refreshToken: () => Promise<string | null>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const API_BASE_URL = 'http://localhost:8000/api'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('auth:user')
    const storedToken = localStorage.getItem('auth:token')
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
      setToken(storedToken)
    }
  }, [])

  function logout() {
    setUser(null)
    setToken(null)
    localStorage.removeItem('auth:user')
    localStorage.removeItem('auth:token')
  }

  async function login(username: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Login failed')
      }

      const data = await response.json()
      const { user: userData, tokens } = data
      
      setUser(userData)
      setToken(tokens.access)
      localStorage.setItem('auth:user', JSON.stringify(userData))
      localStorage.setItem('auth:token', tokens.access)
      localStorage.setItem('auth:refresh', tokens.refresh)
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  async function refreshToken() {
    const refreshToken = localStorage.getItem('auth:refresh')
    if (!refreshToken) {
      logout()
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken }),
      })

      if (response.ok) {
        const data = await response.json()
        setToken(data.access)
        localStorage.setItem('auth:token', data.access)
        return data.access
      } else {
        logout()
        return null
      }
    } catch (error) {
      console.error('Token refresh error:', error)
      logout()
      return null
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({ isAuthenticated: !!user, user, login, logout, token, refreshToken }),
    [user, token]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


