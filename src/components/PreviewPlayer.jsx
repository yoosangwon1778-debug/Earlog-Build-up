import React, { useRef, useState } from 'react'
import { Play, Pause } from 'lucide-react'
import './PreviewPlayer.css'

// 초 → '0:07'
const toTime = (sec) => {
  const s = Math.floor(sec || 0)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// iTunes 30초 미리듣기를 우리 화면 안에서 재생하는 작은 플레이어
// src가 바뀌면 처음부터 다시 시작하도록, 쓰는 곳에서 key={src}를 붙여요
const PreviewPlayer = ({ src, label = '30초 미리듣기' }) => {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(30)
  const [failed, setFailed] = useState(false)

  const toggle = async () => {
    const audio = audioRef.current
    if (audio.paused) {
      try {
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
        src={src}
        preload='none'
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setCurrent(0)
        }}
        onTimeUpdate={(e) => setCurrent(e.target.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.target.duration || 30)}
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
