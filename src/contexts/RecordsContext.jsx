import React, { createContext, startTransition, useContext, useEffect, useState } from 'react'
import * as api from '../lib/api'
import { useAuth } from './AuthContext'

const RecordsContext = createContext(null)

export const RecordsProvider = ({ children }) => {
    const { user, expire } = useAuth()
    const userId = user?.id
    const [data, setData] = useState(null)
    const [loadCount, setLoadCount] = useState(0)

    const mine = data && data.userId === userId ? data : null
    const records = mine?.records ?? []
    const loadError = mine?.error ?? ''
    const loading = !mine

    useEffect(() => {
        if (!userId) return
        let cancelled = false
        const load = async () => {
            try {
                const list = await api.getRecords()
                if (!cancelled) setData({ userId, records: list, error: '' })
            } catch (error) {
                if (cancelled) return
                if (error.status === 401) expire(userId)
                else setData({ userId, records: [], error: error.message })
            }
        }
        load()
        return () => {
            cancelled = true
            setData(null)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId, loadCount])

    const reload = () => {
        setData(null)
        setLoadCount((count) => count + 1)
    }

    const changeRecords = (change) => {
        setData((prev) =>
            prev && prev.userId === userId ? { ...prev, records: change(prev.records) } : prev
        )
    }

    const saveRecord = async (record) => {
        const saved = record.id
            ? await api.updateRecord(record.id, record)
            : await api.createRecord(record)
        changeRecords((list) => [...list.filter((r) => r.id !== saved.id), saved])
        return saved
    }

    const deleteRecord = async (id, onDeleted) => {
        try {
            await api.deleteRecord(id)
        } catch (error) {
            if (error.status !== 404) throw error
        }
        startTransition(() => {
            onDeleted?.()
            changeRecords((list) => list.filter((r) => r.id !== id))
        })
    }

    return (
        <RecordsContext.Provider
            value={{ records, loading, loadError, reload, saveRecord, deleteRecord }}
        >
            {children}
        </RecordsContext.Provider>
    )
}

export const useRecords = () => {
    const value = useContext(RecordsContext)
    if (!value) throw new Error('useRecords는 RecordsProvider 안에서만 쓸 수 있어요')
    return value
}
