import React, { useRef, useState } from 'react'
import { Play, Pause } from 'lucide-react'
import { getDeezerPreview } from '../lib/music'
import './PreviewPlayer.css'

// 초 → '0:07'
const toTime = (sec) => {
  const s = Math.floor(sec || 0)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const FRESH_MS = 10 * 60 * 1000 // Deezer 주소는 15분 유효 → 10분 지나면 새로 받기

// 30초 미리듣기를 우리 화면 안에서 재생하는 작은 플레이어
// iTunes 곡은 src(주소)로, Deezer 곡은 deezerId로 받아서 재생 버튼을 누를 때 주소를 새로 받아 옴
// 곡이 바뀌면 처음부터 다시 시작하도록, 쓰는 곳에서 key를 붙여요
const PreviewPlayer = ({ src, deezerId, label = '30초 미리듣기' }) => {
  const audioRef = useRef(null)
  const fetchedAtRef = useRef(0) // Deezer 주소를 받은 시간
  const resumeAtRef = useRef(0) // 주소를 새로 받았을 때 이어서 재생할 위치
  const [isPlaying, setIsPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(30)
  const [failed, setFailed] = useState(false)

  const toggle = async () => {
    const audio = audioRef.current
    if (audio.paused) {
      try {
        if (!src && deezerId && Date.now() - fetchedAtRef.current > FRESH_MS) {
          resumeAtRef.current = audio.currentTime
          audio.src = await getDeezerPreview(deezerId)
          fetchedAtRef.current = Date.now()
        }
        await audio.play()
      } catch (err) {
        // 브라우저가 재생을 잠깐 막은 것(NotAllowedError)이면 버튼을 그대로 두고, 파일 자체가 안 열릴 때만 실패 문구
        if (err.name !== 'NotAllowedError') setFailed(true)
      }
    } else {
      audio.pause()
    }
  }

  const seek = (e) => {
    const time = Number(e.target.value)
    audioRef.current.currentTime = time
    setCurrent(time)
  }

  if (failed) {
    return <p className='preview-player-fail'>미리듣기를 불러오지 못했어요.</p>
  }

  return (
    <div className='preview-player'>
      <audio
        ref={audioRef}
        src={src || undefined}
        preload='none'
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setCurrent(0)
        }}
        onTimeUpdate={(e) => setCurrent(e.target.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.target.duration || 30)
          if (resumeAtRef.current) {
            e.target.currentTime = resumeAtRef.current
            resumeAtRef.current = 0
          }
        }}
        onError={() => setFailed(true)}
      />
      <button
        type='button'
        className='preview-player-btn'
        onClick={toggle}
        aria-label={isPlaying ? '멈춤' : `${label} 재생`}
      >
        {isPlaying ? <Pause size={16} aria-hidden='true' /> : <Play size={16} aria-hidden='true' />}
      </button>
      <span className='preview-player-label'>{label}</span>
      <input
        type='range'
        className='preview-player-bar'
        min={0}
        max={duration}
        step={0.1}
        value={current}
        onChange={seek}
        aria-label='재생 위치'
      />
      <span className='preview-player-time'>
        {toTime(current)} / {toTime(duration)}
      </span>
    </div>
  )
}

export default PreviewPlayer
