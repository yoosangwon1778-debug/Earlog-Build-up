import React, { useEffect, useRef, useState } from 'react'
import { Play, Pause, Volume2, VolumeX, X } from 'lucide-react'
import { getYoutubeId, loadYoutubeApi } from '../../lib/youtube'
import { getDeezerPreview } from '../../lib/music'
import VideoSearch from '../../components/VideoSearch'
import './MusicPlayer.css'

// 초 → '1:07'
const toTime = (sec) => {
  const s = Math.floor(sec || 0)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// 우리가 디자인한 플레이어 블록 하나로 두 가지 소리를 틀어요
// - 미리듣기: 30초 파일 → 숨은 <audio>로 재생 (소리 파일이라 우리 플레이어로 틀어도 됨)
//   iTunes 곡은 previewUrl(주소)로, Deezer 곡은 deezerId로 받아서 재생할 때 주소를 새로 받아 옴 (Deezer 주소는 15분 뒤 막힘)
// - 전곡: 유튜브 영상 → IFrame Player API로 조종. 영상은 숨기면 안 돼서 앨범 커버 자리(videoBox)에 보여 줌
// videoBox: Detail 왼쪽 칸의 빈 상자 / onVideoShow(true · false): 커버 ↔ 영상 바꾸기
const FRESH_MS = 10 * 60 * 1000 // Deezer 주소는 15분 유효 → 10분 지나면 새로 받기

const MusicPlayer = ({ musicUrl, previewUrl, deezerId, song, artist, onPickVideo, videoBox, onVideoShow }) => {
  const hasPreview = Boolean(previewUrl || deezerId) // iTunes 주소나 Deezer 곡 번호 중 하나라도 있으면 미리듣기
  const videoId = getYoutubeId(musicUrl)
  const [source, setSource] = useState(hasPreview ? 'preview' : 'full') // preview · full

  // 미리듣기 상태
  const audioRef = useRef(null)
  const [pPlaying, setPPlaying] = useState(false)
  const [pTime, setPTime] = useState(0)
  const [pLength, setPLength] = useState(30)
  const [pFailed, setPFailed] = useState(false)
  const fetchedAtRef = useRef(0) // Deezer 주소를 받은 시간
  const resumeAtRef = useRef(0) // 주소를 새로 받았을 때 이어서 재생할 위치

  // 전곡(유튜브) 상태
  const ytRef = useRef(null) // YT.Player
  const [fStatus, setFStatus] = useState('idle') // idle · loading · ready · error
  const [fPlaying, setFPlaying] = useState(false)
  const [fTime, setFTime] = useState(0)
  const [fLength, setFLength] = useState(0)
  const startAfterPick = useRef(false) // 영상을 고른 뒤 바로 재생할지

  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false) // 유튜브 onReady 안에서 지금 값을 읽으려고 ref에도 둠
  const aliveRef = useRef(true) // 화면을 떠난 뒤에 플레이어가 늦게 만들어지지 않게
  const boxRef = useRef(videoBox) // 떠날 때(cleanup) 지금 상자를 읽으려고
  boxRef.current = videoBox

  // ---- 전곡 플레이어 만들기 · 없애기 ----
  const closeFull = () => {
    ytRef.current?.destroy()
    ytRef.current = null
    if (videoBox) videoBox.innerHTML = '' // React가 그리지 않는 빈 상자라 비워도 괜찮음
    setFStatus('idle')
    setFPlaying(false)
    setFTime(0)
    onVideoShow(false)
  }

  const startFull = async () => {
    if (!videoId || !videoBox) return
    setFStatus('loading')
    onVideoShow(true)
    try {
      const YT = await loadYoutubeApi()
      if (!aliveRef.current || ytRef.current) return // 기다리는 동안 화면을 떠났거나 이미 만들어졌으면 그만
      const el = document.createElement('div') // 유튜브가 이 div를 iframe으로 바꿔 끼움
      videoBox.appendChild(el)
      ytRef.current = new YT.Player(el, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { controls: 0, rel: 0, playsinline: 1 }, // 유튜브 기본 버튼은 끄고 우리 버튼으로
        events: {
          onReady: (e) => {
            setFStatus('ready')
            setFLength(e.target.getDuration())
            if (mutedRef.current) e.target.mute()
            e.target.playVideo()
          },
          onStateChange: (e) => {
            const S = YT.PlayerState
            setFPlaying(e.data === S.PLAYING || e.data === S.BUFFERING)
            if (e.data === S.ENDED) setFTime(0)
          },
          onError: () => {
            setFStatus('error') // 퍼가기를 막은 영상 · 지워진 영상
            setFPlaying(false)
          },
        },
      })
    } catch {
      setFStatus('error')
    }
  }

  // 재생 중일 때만 0.25초마다 지금 위치를 읽어 막대를 움직임 (유튜브는 timeupdate 이벤트가 없어서)
  useEffect(() => {
    if (!fPlaying) return
    const timer = setInterval(() => {
      const player = ytRef.current
      if (!player?.getCurrentTime) return
      setFTime(player.getCurrentTime())
      setFLength(player.getDuration())
    }, 250)
    return () => clearInterval(timer)
  }, [fPlaying])

  // 영상을 새로 고르면 주소(videoId)가 바뀐 뒤 바로 재생
  useEffect(() => {
    if (videoId && startAfterPick.current) {
      startAfterPick.current = false
      startFull()
    }
    // startFull은 매번 새로 만들어지는 함수라 배열에 넣지 않음 (videoId가 바뀔 때만)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId])

  // 다른 기록으로 넘어가거나 화면을 떠나면 플레이어를 없애고 커버로 되돌림
  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
      ytRef.current?.destroy()
      ytRef.current = null
      if (boxRef.current) boxRef.current.innerHTML = ''
      onVideoShow(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pickVideo = (video) => {
    closeFull()
    startAfterPick.current = true
    onPickVideo(video) // 기록에 주소 저장 → musicUrl이 바뀜 → 위 effect가 재생
  }

  // ---- 버튼 ----
  const isFull = source === 'full'
  const isPlaying = isFull ? fPlaying : pPlaying
  const time = isFull ? fTime : pTime
  const length = isFull ? fLength : pLength
  const canPlay = isFull ? Boolean(videoId) && fStatus !== 'error' : !pFailed

  const toggle = async () => {
    if (isFull) {
      if (!ytRef.current) return startFull()
      if (fPlaying) ytRef.current.pauseVideo()
      else ytRef.current.playVideo()
      return
    }
    const audio = audioRef.current
    if (audio.paused) {
      try {
        if (!previewUrl && deezerId && Date.now() - fetchedAtRef.current > FRESH_MS) {
          resumeAtRef.current = audio.currentTime
          audio.src = await getDeezerPreview(deezerId)
          fetchedAtRef.current = Date.now()
        }
        await audio.play()
      } catch (err) {
        if (err.name !== 'NotAllowedError') setPFailed(true)
      }
    } else {
      audio.pause()
    }
  }

  const seek = (e) => {
    const value = Number(e.target.value)
    if (isFull) {
      ytRef.current?.seekTo(value, true)
      setFTime(value)
    } else {
      audioRef.current.currentTime = value
      setPTime(value)
    }
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    mutedRef.current = next
    if (audioRef.current) audioRef.current.muted = next
    if (ytRef.current?.mute) next ? ytRef.current.mute() : ytRef.current.unMute()
  }

  // 미리듣기 ↔ 전곡: 듣던 쪽은 멈춤 (영상은 그대로 두고, 닫기는 X 버튼으로)
  const switchSource = (next) => {
    if (next === source) return
    if (next === 'full') audioRef.current?.pause()
    else ytRef.current?.pauseVideo?.()
    setSource(next)
  }

  // 막대가 채워진 만큼 색칠 (CSS 변수로 넘김)
  const progress = length > 0 ? Math.min(100, (time / length) * 100) : 0

  let note = ''
  if (isFull && !videoId) note = '아직 연결된 전곡 영상이 없어요.'
  else if (isFull && fStatus === 'loading') note = '유튜브 플레이어를 여는 중…'
  else if (isFull && fStatus === 'error') note = '이 영상은 여기서 재생할 수 없어요. 다른 영상을 골라 주세요.'
  else if (isFull && fStatus === 'ready') note = '왼쪽 YouTube 영상으로 재생 중이에요.'
  else if (!isFull && pFailed) note = '미리듣기를 불러오지 못했어요.'

  return (
    <div className='song-player'>
      {hasPreview && (
        <audio
          ref={audioRef}
          src={previewUrl || undefined}
          preload='none'
          onPlay={() => setPPlaying(true)}
          onPause={() => setPPlaying(false)}
          onEnded={() => {
            setPPlaying(false)
            setPTime(0)
          }}
          onTimeUpdate={(e) => setPTime(e.target.currentTime)}
          onLoadedMetadata={(e) => {
            setPLength(e.target.duration || 30)
            if (resumeAtRef.current) {
              e.target.currentTime = resumeAtRef.current
              resumeAtRef.current = 0
            }
          }}
          onError={() => setPFailed(true)}
        />
      )}

      <div className='song-player-head'>
        {hasPreview ? (
          <div className='song-player-tabs' role='tablist' aria-label='듣는 방법'>
            <button
              type='button'
              role='tab'
              aria-selected={!isFull}
              className={`song-player-tab${!isFull ? ' is-on' : ''}`}
              onClick={() => switchSource('preview')}
            >
              30초 미리듣기
            </button>
            <button
              type='button'
              role='tab'
              aria-selected={isFull}
              className={`song-player-tab${isFull ? ' is-on' : ''}`}
              onClick={() => switchSource('full')}
            >
              전곡
            </button>
          </div>
        ) : (
          <span className='song-player-badge'>전곡</span>
        )}

        {fStatus !== 'idle' && (
          <button type='button' className='song-player-close' onClick={closeFull}>
            <X size={14} aria-hidden='true' />
            영상 닫기
          </button>
        )}
      </div>

      <div className='song-player-main'>
        <button
          type='button'
          className='song-player-play'
          onClick={toggle}
          disabled={!canPlay}
          aria-label={isPlaying ? '멈춤' : '재생'}
        >
          {isPlaying ? <Pause size={20} aria-hidden='true' /> : <Play size={20} aria-hidden='true' />}
        </button>

        <div className='song-player-body'>
          <p className='song-player-now'>
            <strong>{song}</strong>
            <span>{artist}</span>
          </p>
          <div className='song-player-track'>
            <span className='song-player-time'>{toTime(time)}</span>
            <input
              type='range'
              className='song-player-bar'
              min={0}
              max={length || 1}
              step={0.1}
              value={time}
              onChange={seek}
              disabled={!canPlay || (isFull && fStatus !== 'ready')}
              style={{ '--progress': `${progress}%` }}
              aria-label='재생 위치'
            />
            <span className='song-player-time'>{toTime(length)}</span>
          </div>
        </div>

        <button
          type='button'
          className='song-player-mute'
          onClick={toggleMute}
          aria-label={muted ? '소리 켜기' : '소리 끄기'}
        >
          {muted ? <VolumeX size={18} aria-hidden='true' /> : <Volume2 size={18} aria-hidden='true' />}
        </button>
      </div>

      {note && <p className='song-player-note'>{note}</p>}

      {isFull && (!videoId || fStatus === 'error') && (
        <VideoSearch
          song={song}
          artist={artist}
          onPick={pickVideo}
          buttonLabel={videoId ? '다른 영상 찾기' : '전곡 찾기'}
        />
      )}
    </div>
  )
}

export default MusicPlayer
