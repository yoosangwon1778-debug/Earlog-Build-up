import React, { createContext, startTransition, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../lib/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const checkRef = useRef(0)
    const navigate = useNavigate()

    const changeUser = (nextUser) => {
        checkRef.current += 1
        setUser(nextUser)
        setLoadError('')
        setLoading(false)
    }

    const checkLogin = async () => {
        checkRef.current += 1
        const check = checkRef.current
        setLoading(true)
        setLoadError('')
        try {
            const me = await api.getMe()
            if (check === checkRef.current) changeUser(me)
        } catch (error) {
            if (check !== checkRef.current) return
            setLoadError(error.message)
            setLoading(false)
        }
    }

    useEffect(() => {
        checkLogin()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const signup = async (form) => changeUser(await api.signup(form))

    const login = async (form) => changeUser(await api.login(form))

    const logout = async () => {
        await api.logout()
        startTransition(() => {
            navigate('/')
            changeUser(null)
        })
    }

    const expire = () => changeUser(null)

    const changeNickname = async (nickname) => changeUser(await api.changeNickname(nickname))

    return (
        <AuthContext.Provider
            value={{ user, loading, loadError, checkLogin, signup, login, logout, expire, changeNickname }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const value = useContext(AuthContext)
    if (!value) throw new Error('useAuth는 AuthProvider 안에서만 쓸 수 있어요')
    return value
}
