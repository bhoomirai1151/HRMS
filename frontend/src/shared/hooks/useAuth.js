import { useState, useEffect } from 'react'
import { getSession, setSession, clearSession } from '../utils/auth'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const session = getSession()
    if (session) {
      setUser(session)
      setIsAuthenticated(true)
    }
    setIsLoading(false)
  }, [])

  const login = (userData) => {
    setSession(userData)
    setUser(userData)
    setIsAuthenticated(true)
  }

  const logout = () => {
    clearSession()
    setUser(null)
    setIsAuthenticated(false)
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout
  }
}
