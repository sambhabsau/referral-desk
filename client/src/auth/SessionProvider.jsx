import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as client from '../api/client.js'

const TOKEN_KEY = 'access_token'
const SessionContext = createContext(null)

export const useSession = () => useContext(SessionContext)

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null) // { accessToken, user } when signed in
  const [loading, setLoading] = useState(true) // true until the saved token is checked
  const [connectionError, setConnectionError] = useState('')

  const startSession = ({ access_token, user }) => {
    localStorage.setItem(TOKEN_KEY, access_token)
    setConnectionError('')
    setSession({ accessToken: access_token, user })
  }

  // Ends the session the given token belongs to. A late reply about an old
  // token must not sign out someone who has since logged in again.
  const endSession = useCallback((token) => {
    if (localStorage.getItem(TOKEN_KEY) === token) localStorage.removeItem(TOKEN_KEY)
    setSession((current) => (current?.accessToken === token ? null : current))
  }, [])

  const checkSavedSession = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY)
    setConnectionError('')
    if (token) {
      setLoading(true)
      try {
        const { user } = await client.getMe(token)
        setSession({ accessToken: token, user })
      } catch (error) {
        // Only "unauthorized" means the session is over. If the server is
        // down, keep the token so the user is still signed in afterwards.
        if (error.code === 'unauthorized') endSession(token)
        else setConnectionError(error.message)
      }
    }
    setLoading(false)
  }, [endSession])

  useEffect(() => {
    checkSavedSession()
  }, [checkSavedSession])

  const value = {
    session,
    user: session?.user,
    accessToken: session?.accessToken,
    loading,
    connectionError,
    checkSavedSession,
    endSession,
    signUp: async (email, password) => startSession(await client.signup(email, password)),
    signIn: async (email, password) => startSession(await client.login(email, password)),
    signOut: () => endSession(session?.accessToken),
  }

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
