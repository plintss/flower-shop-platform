import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { clearTokens, getAccessToken, saveTokens } from '../storage/tokens.js'
import { AuthContext } from './AuthContext.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null))
  }, [])

  useEffect(() => {
    let ignore = false

    async function restore() {
      try {
        const token = await getAccessToken()

        if (!token) {
          return
        }

        const me = await api.fetchMe()

        if (!ignore) {
          setUser(me)
        }
      } catch {
        await clearTokens().catch(() => {})
        if (!ignore) {
          setUser(null)
        }
      } finally {
        if (!ignore) {
          setStatus('ready')
        }
      }
    }

    restore()

    return () => {
      ignore = true
    }
  }, [])

  async function login(username, password) {
    const tokens = await api.login(username, password)
    await saveTokens(tokens)
    const me = await api.fetchMe()
    setUser(me)
  }

  async function register(data) {
    await api.register(data)
    await login(data.username, data.password)
  }

  async function logout() {
    await clearTokens().catch(() => {})
    setUser(null)
  }

  const value = { user, status, login, register, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider