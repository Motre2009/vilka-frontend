import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    getCurrentUser,
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
} from '../api/auth'
import { AuthContext } from './authContext'

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [status, setStatus] = useState('loading')

    useEffect(() => {
        let active = true

        getCurrentUser()
            .then((current) => {
                if (!active) return
                setUser(current)
                setStatus(current ? 'authenticated' : 'guest')
            })
            .catch(() => {
                if (!active) return
                setUser(null)
                setStatus('guest')
            })

        return () => {
            active = false
        }
    }, [])

    const login = useCallback(async (email, password) => {
        const current = await loginRequest(email, password)
        setUser(current)
        setStatus(current ? 'authenticated' : 'guest')
        return current
    }, [])

    const register = useCallback(async (data) => {
        const current = await registerRequest(data)
        setUser(current)
        setStatus(current ? 'authenticated' : 'guest')
        return current
    }, [])

    const logout = useCallback(async () => {
        try {
            await logoutRequest()
        } finally {
            setUser(null)
            setStatus('guest')
        }
    }, [])

    const value = useMemo(
        () => ({ user, status, login, register, logout }),
        [user, status, login, register, logout],
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
