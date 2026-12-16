import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { searchVideos } from '../lib/youtube'
import './VideoSearch.css'

// 앱 안 유튜브 영상 검색: 버튼을 누르면 "가수 곡명"으로 5개 찾아 목록으로 보여 줌
// 자동으로 검색하지 않는 이유: 하루 검색 횟수(약 100번)가 정해져 있어서 누를 때만 씀
const VideoSearch = ({ song, artist, onPick, buttonLabel = '영상 찾기' }) => {
  const [status, setStatus] = useState('idle') // idle · loading · done · error
  const [videos, setVideos] = useState([])
  const term = `${artist} ${song}`.trim()

  const search = async () => {
    setStatus('loading')
    try {
      const list = await searchVideos(term)
      setVideos(list)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const pick = (video) => {
    onPick(video)
    setStatus('idle')
    setVideos([])
  }

  if (status === 'idle') {
    return (
      <button type='button' className='btn btn-secondary video-search-open' onClick={search} disabled={!song.trim()}>
        <Search size={16} aria-hidden='true' />
        {buttonLabel}
      </button>
    )
  }

  return (
    <div className='video-search'>
      <div className='video-search-head'>
        <p className='video-search-title'>“{term}” 영상</p>
        <button type='button' className='video-search-close' onClick={() => setStatus('idle')}>
          닫기
        </button>
      </div>

      {status === 'loading' && <p className='video-search-msg'>찾는 중…</p>}
      {status === 'error' && (
        <p className='video-search-msg'>지금은 영상을 찾을 수 없어요. 유튜브 주소를 직접 붙여 넣어도 돼요.</p>
      )}
      {status === 'done' && videos.length === 0 && <p className='video-search-msg'>맞는 영상이 없어요.</p>}

      {status === 'done' && videos.length > 0 && (
        <ul className='video-search-list'>
          {videos.map((video) => (
            <li key={video.id}>
              <button type='button' className='video-search-item' onClick={() => pick(video)}>
                <img className='video-search-thumb' src={video.thumbUrl} alt='' />
                <span className='video-search-text'>
                  <span className='video-search-name'>{video.title}</span>
                  <span className='video-search-channel'>{video.channel}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default VideoSearch
