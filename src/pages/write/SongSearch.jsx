import React, { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { searchTracks } from '../../lib/music'
import PreviewPlayer from '../../components/PreviewPlayer'
import './SongSearch.css'

// 곡 검색: 고르면 곡명 · 아티스트 · 앨범 커버를 채워요 (직접 입력도 그대로 가능)
const SongSearch = ({ song, artist, coverUrl, previewUrl, onPick, onClearCover }) => {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle') // idle · loading · done · error

  const keyword = term.trim()
  const isOpen = keyword.length >= 2

  useEffect(() => {
    if (keyword.length < 2) return
    let ignore = false // 늦게 온 예전 결과는 버리기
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
    }, 400) // 입력이 0.4초 멈추면 검색
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [keyword])

  const pick = (track) => {
    onPick(track)
    setTerm('')
    setResults([])
    setStatus('idle')
  }

  return (
    <div className='song-search'>
      <label htmlFor='song-search' className='write-label'>
        곡 검색 <span className='write-legend-sub'>· 고르면 곡명 · 아티스트 · 앨범 커버가 채워져요</span>
      </label>
      <div className='song-search-box'>
        <Search className='song-search-icon' size={18} aria-hidden='true' />
        <input
          id='song-search'
          type='search'
          className='write-input song-search-input'
          placeholder='곡명이나 가수로 검색 (예: 밤편지)'
          autoComplete='off'
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        {isOpen && (
          <div className='song-search-panel'>
            {(status === 'idle' || status === 'loading') && <p className='song-search-msg'>찾는 중…</p>}
            {status === 'error' && <p className='song-search-msg'>지금은 검색할 수 없어요. 직접 적어 주세요.</p>}
            {status === 'done' && results.length === 0 && (
              <p className='song-search-msg'>검색 결과가 없어요. 곡명과 가수를 직접 적어도 돼요.</p>
            )}
            {status === 'done' && results.length > 0 && (
              <ul className='song-search-list'>
                {results.map((t) => (
                  <li key={t.externalId}>
                    <button type='button' className='song-search-item' onClick={() => pick(t)}>
                      <img className='song-search-thumb' src={t.coverUrl} alt='' loading='lazy' />
                      <span className='song-search-text'>
                        <strong className='song-search-title'>{t.title}</strong>
                        <span className='song-search-sub'>{t.artist} · {t.album}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      {!coverUrl && !song && (
        <p className='song-search-hint'>먼저 곡을 검색해서 골라 주세요. 찾는 곡이 없으면 아래에 곡명과 아티스트를 직접 적어도 돼요.</p>
      )}
      {coverUrl && (
        <div className='song-search-picked'>
          <img className='song-search-picked-cover' src={coverUrl} alt={`${song} 앨범 커버`} />
          <span className='song-search-text'>
            <strong className='song-search-title'>{song || '곡명 없음'}</strong>
            <span className='song-search-sub'>{artist || '가수 없음'} · 앨범 커버</span>
          </span>
          <button type='button' className='song-search-remove' onClick={onClearCover}>
            <X size={14} aria-hidden='true' /> 커버 빼기
          </button>
        </div>
      )}
      {coverUrl && /^[\x20-\x7E]+$/.test(song) && (
        // 검색은 미국 스토어라 한국 곡도 영어 제목으로 올 때가 있어요 (예: 밤편지 → Through the Night)
        <p className='song-search-hint is-sub'>곡명이 영어로 들어왔다면 아래 곡명 칸에서 한국어로 고쳐도 돼요.</p>
      )}
      {previewUrl && <PreviewPlayer key={previewUrl} src={previewUrl} label='고른 곡 미리듣기' />}
    </div>
  )
}

export default SongSearch
