import { createContext, useState, useEffect } from 'react'
import { getCurrentUser, logoutUser } from '../services/authService'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load user from localStorage on app start
    const savedUser = getCurrentUser()
    if (savedUser) setUser(savedUser)
    setLoading(false)
  }, [])

  const logout = () => {
    logoutUser()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}