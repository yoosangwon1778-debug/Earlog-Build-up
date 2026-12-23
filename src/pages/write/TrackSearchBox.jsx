import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { useTrackSearch } from '../../hooks/useTrackSearch'
import './SongSearch.css'

// 곡 검색칸 + 결과 목록 (고르면 onPick(track), 칸은 비워짐)
// 쓰기 화면 '그날 들은 다른 곡'과 상세 화면 '+ 추가하기'가 같이 씀
const TrackSearchBox = ({ id, placeholder, disabled = false, autoFocus = false, onPick }) => {
  const [term, setTerm] = useState('')
  const { results, status, isOpen, reset } = useTrackSearch(term)

  const pick = (track) => {
    setTerm('')
    reset()
    onPick(track)
  }

  return (
    <div className='song-search-box'>
      <Search className='song-search-icon' size={18} aria-hidden='true' />
      <input
        id={id}
        type='search'
        className='write-input song-search-input'
        placeholder={placeholder}
        autoComplete='off'
        autoFocus={autoFocus}
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        disabled={disabled}
      />
      {isOpen && !disabled && (
        <div className='song-search-panel'>
          {(status === 'idle' || status === 'loading') && <p className='song-search-msg'>찾는 중…</p>}
          {status === 'error' && <p className='song-search-msg'>지금은 검색할 수 없어요.</p>}
          {status === 'done' && results.length === 0 && <p className='song-search-msg'>검색 결과가 없어요.</p>}
          {status === 'done' && results.length > 0 && (
            <ul className='song-search-list'>
              {results.map((t) => (
                <li key={`${t.source}-${t.externalId}`}>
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
  )
}

export default TrackSearchBox
