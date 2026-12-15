import React, { createContext, useContext, useEffect, useState } from 'react'
import { records as sampleRecords } from '../data/records'
import { loadRecords, saveRecords } from '../lib/storage'

const RecordsContext = createContext(null)

export const RecordsProvider = ({ children }) => {
    const [records, setRecords] = useState(() => loadRecords() ?? sampleRecords)
    const [saveFailed, setSaveFailed] = useState(false)

    useEffect(() => {
        const ok = saveRecords(records)
        setSaveFailed(!ok)
    }, [records])

    const saveRecord = (record) => {
        setRecords((prev) => [...prev.filter((r) => r.date !== record.date), record])
    }

    const deleteRecord = (date) => {
        setRecords((prev) => prev.filter((r) => r.date !== date))
    }

    return (
        <RecordsContext.Provider value={{ records, saveRecord, deleteRecord, saveFailed }}>
            {children}
        </RecordsContext.Provider>
    )
}

export const useRecords = () => {
    const value = useContext(RecordsContext)
    if (!value) throw new Error('useRecords는 RecordsProvider 안에서만 쓸 수 있어요')
    return value
}