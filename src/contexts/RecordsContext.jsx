import React, { createContext, useContext, useEffect, useState } from 'react'
import { records as sampleRecords } from '../data/records'
import { loadRecords, saveRecords } from '../lib/storage'
import { needsCover, findCover } from '../lib/coverBackfill'
import { migrateRecords } from '../lib/records'

const RecordsContext = createContext(null)

export const RecordsProvider = ({ children }) => {
    const [records, setRecords] = useState(() => migrateRecords(loadRecords() ?? sampleRecords))
    const [saveFailed, setSaveFailed] = useState(false)

    useEffect(() => {
        const ok = saveRecords(records)
        setSaveFailed(!ok)
    }, [records])

    // 앱을 열 때 한 번: 커버 없는 옛 기록에 앨범 커버 · 미리듣기를 찾아 채움
    // 곡 검색은 1분에 약 20번 제한이라 한 곡씩 0.6초 쉬면서, 한 번에 최대 15곡
    useEffect(() => {
        let cancelled = false // 화면이 사라지면(StrictMode 두 번 실행 포함) 멈춤
        const run = async () => {
            const targets = records.filter(needsCover).slice(0, 15)
            for (const target of targets) {
                if (cancelled) return
                let found
                try {
                    found = await findCover(target)
                } catch {
                    return // 검색 실패(인터넷 등) → 표시하지 않고 다음에 앱을 열 때 다시
                }
                if (cancelled) return
                setRecords((prev) =>
                    prev.map((r) =>
                        r.id === target.id && !r.coverUrl
                            ? {
                                ...r,
                                coverUrl: found?.coverUrl || '',
                                previewUrl: r.previewUrl || found?.previewUrl || '',
                                // 미리듣기가 아직 없을 때만 Deezer 곡 번호도 (있던 미리듣기는 그대로)
                                deezerId: r.deezerId || (r.previewUrl ? '' : found?.deezerId || ''),
                                coverChecked: true, // 찾았든 못 찾았든 다시 찾지 않음
                            }
                            : r
                    )
                )
                await new Promise((resolve) => setTimeout(resolve, 600))
            }
        }
        run()
        return () => {
            cancelled = true
        }
        // 처음 한 번만 (records가 바뀔 때마다 다시 돌면 검색이 계속 일어남)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const saveRecord = (record) => {
        setRecords((prev) => [...prev.filter((r) => r.id !== record.id), record])
    }

    const deleteRecord = (id) => {
        setRecords((prev) => prev.filter((r) => r.id !== id))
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