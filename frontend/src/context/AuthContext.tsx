import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { api } from '../api'

interface AuthContextType {
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  login: async () => {},
  logout: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('inkventory_token')
    if (token) {
      api.checkAuth().then(r => setIsAuthenticated(r.authenticated))
    }
  }, [])

  const login = async (username: string, password: string) => {
    const { token } = await api.login(username, password)
    localStorage.setItem('inkventory_token', token)
    setIsAuthenticated(true)
  }

  const logout = () => {
    localStorage.removeItem('inkventory_token')
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
