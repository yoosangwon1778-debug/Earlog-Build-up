import { useEffect, useState } from 'react'
import { searchTracks } from '../lib/music'

// 곡 검색 (대표 곡 검색 · 그날 들은 다른 곡 검색이 같이 씀)
// 글자를 2자 이상 적고 0.4초 멈추면 검색, 늦게 온 예전 결과는 버림
export const useTrackSearch = (term) => {
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle') // idle · loading · done · error

  const keyword = term.trim()
  const isOpen = keyword.length >= 2

  useEffect(() => {
    if (keyword.length < 2) return
    let ignore = false
    const timer = setTimeout(async () => {
      setStatus('loading')
      try {
        const tracks = await searchTracks(keyword)
        if (ignore) return
        setResults(tracks)
        setStatus('done')
      } catch {
        if (ignore) return
        setResults([])
        setStatus('error')
      }
    }, 400)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [keyword])

  // 곡을 고른 뒤 목록 닫기
  const reset = () => {
    setResults([])
    setStatus('idle')
  }

  return { results, status, isOpen, reset }
}
