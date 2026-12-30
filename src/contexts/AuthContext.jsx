import React, { createContext, startTransition, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../lib/api'
import { clearDraft, clearKakaoReturn, clearOthersDraft, getDraftPath, hasKakaoReturn } from '../lib/draft'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const checkRef = useRef(0)
    const userIdRef = useRef(null)
    const navigate = useNavigate()

    const changeUser = (nextUser) => {
        checkRef.current += 1
        userIdRef.current = nextUser?.id ?? null
        clearKakaoReturn()
        if (nextUser) clearOthersDraft(nextUser.id)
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
            if (check !== checkRef.current) return
            const fromKakao = hasKakaoReturn() && window.location.pathname === '/calendar'
            startTransition(() => {
                changeUser(me)
                const draftPath = me && fromKakao ? getDraftPath() : ''
                if (draftPath) navigate(draftPath, { replace: true })
            })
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
        clearDraft()
        startTransition(() => {
            navigate('/')
            changeUser(null)
        })
    }

    const expire = (userId, beforeLeave) => {
        if (userIdRef.current !== userId) return
        beforeLeave?.()
        changeUser(null)
    }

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
