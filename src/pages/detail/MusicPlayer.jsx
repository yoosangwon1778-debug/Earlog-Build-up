import React, { useState } from 'react'
import { Play } from 'lucide-react'
import { getYoutubeId } from '../../lib/youtube'
import PreviewPlayer from '../../components/PreviewPlayer'
import VideoSearch from '../../components/VideoSearch'
import './MusicPlayer.css'

// 위: 30초 미리듣기(있으면) / 아래: 유튜브 전곡
// 링크 있음 → 전곡 듣기 → 그 자리에 플레이어 / 링크 없음 → 앱 안에서 영상 찾기 → 고르면 바로 재생 + 기록에 저장
const MusicPlayer = ({ musicUrl, previewUrl, deezerId, song, artist, onPickVideo }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [autoplay, setAutoplay] = useState(false)
  const id = getYoutubeId(musicUrl)

  // 방금 고른 영상은 버튼을 한 번 더 누르지 않게 바로 재생
  const pickVideo = (video) => {
    onPickVideo(video)
    setIsOpen(true)
    setAutoplay(true)
  }

  return (
    <div className='music-player'>
      {(previewUrl || deezerId) && <PreviewPlayer key={previewUrl || deezerId} src={previewUrl} deezerId={deezerId} />}

      {id && isOpen && (
        <iframe
          className='music-player-frame'
          src={`https://www.youtube.com/embed/${id}${autoplay ? '?autoplay=1' : ''}`}
          title={`${song} - ${artist}`}
          allow='autoplay; encrypted-media; picture-in-picture'
          allowFullScreen
        />
      )}
      {id && !isOpen && (
        <button type='button' className='btn btn-primary' onClick={() => setIsOpen(true)}>
          <Play size={16} aria-hidden='true' />
          전곡 듣기
        </button>
      )}
      {!id && <VideoSearch song={song} artist={artist} onPick={pickVideo} buttonLabel='전곡 찾기' />}
    </div>
  )
}

export default MusicPlayer
