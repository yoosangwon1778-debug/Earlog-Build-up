import React, { useEffect, useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { formatHeadDate, fromDateKey } from '../../lib/date'
import { MOODS } from '../../constants/taxonomy'
import { toWatchUrl } from '../../lib/youtube'
import { useRecords } from '../../contexts/RecordsContext'
import { useAuth } from '../../contexts/AuthContext'
import DetailPhoto from './DetailPhoto'
import MusicPlayer from './MusicPlayer'
import DeleteModal from './DeleteModal'
import Chip from '../../components/Chip'
import Button from '../../components/Button'

const stamp = (iso) =>
  `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일 ${iso.slice(11, 16)}`

// 상세 화면의 기록 카드 하나. 하루에 곡이 여러 개면 이 카드가 아래로 쌓여요.
// 영상 · 삭제 창 상태를 카드마다 따로 가지려고 컴포넌트로 뺐어요.
const DetailCard = ({ record, onDeleted }) => {
  const { saveRecord, deleteRecord } = useRecords()
  const { user, expire } = useAuth()
  const [videoError, setVideoError] = useState('')
  const savingVideoRef = useRef(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const deletingRef = useRef(false)
  const aliveRef = useRef(true)
  const [videoBox, setVideoBox] = useState(null) // 전곡 영상이 들어갈 왼쪽 빈 상자
  const [videoOn, setVideoOn] = useState(false) // true면 커버 대신 영상
  const moodInfo = MOODS.find((m) => m.id === record.mood) || MOODS[0]

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  const closeDelete = () => {
    if (deletingRef.current) return
    setShowDelete(false)
    setDeleteError('')
  }

  const handleDelete = async () => {
    if (deletingRef.current) return
    deletingRef.current = true
    setDeleting(true)
    setDeleteError('')
    try {
      await deleteRecord(record.id, () => {
        if (aliveRef.current) onDeleted()
      })
    } catch (error) {
      if (error.status === 401) expire(user.id)
      else setDeleteError(`삭제하지 못했어요. ${error.message}`)
      deletingRef.current = false
      setDeleting(false)
    }
  }

  const handlePickVideo = async (video) => {
    if (savingVideoRef.current) return
    savingVideoRef.current = true
    setVideoError('')
    try {
      await saveRecord({ ...record, musicUrl: toWatchUrl(video.id) })
    } catch (error) {
      if (error.status === 401) expire(user.id)
      else setVideoError(`영상을 저장하지 못했어요. ${error.fields.musicUrl || error.message}`)
    } finally {
      savingVideoRef.current = false
    }
  }

  return (
    <article className='detail-card' id={`card-${record.id}`}>
      <span
        className='detail-glow'
        style={{ background: `radial-gradient(circle, ${moodInfo.soft}, transparent 70%)` }}
      ></span>

      <div className='detail-left'>
        {!videoOn && (
          <DetailPhoto photoUrl={record.photoUrl} coverUrl={record.coverUrl} moodInfo={moodInfo} />
        )}
        {/* 유튜브 영상은 숨기면 안 돼서 커버 자리에 보여 줌. 안은 MusicPlayer가 채움 */}
        <div ref={setVideoBox} className={`detail-video${videoOn ? ' is-on' : ''}`}></div>
      </div>

      <div className='detail-right'>
        <p className='detail-date'>{formatHeadDate(fromDateKey(record.date))}</p>

        <div className='detail-title'>
          <h1 className='detail-song'>{record.song}</h1>
          <p className='detail-artist'>{record.artist}</p>
        </div>

        <div className='detail-chips'>
          <span
            className='detail-mood'
            style={{ backgroundColor: moodInfo.soft, color: moodInfo.ink }}
          >
            <span className='detail-mood-dot' style={{ backgroundColor: moodInfo.a }}></span>
            {moodInfo.label}
          </span>
          <Chip>{record.region} · {record.genre}</Chip>
          {record.tags.map((tag) => (
            <Chip key={tag} variant='tag'>{tag}</Chip>
          ))}
        </div>

        {record.story?.trim() && (
          <div className='detail-story'>
            <p>{record.story}</p>
          </div>
        )}

        <MusicPlayer
          musicUrl={record.musicUrl}
          previewUrl={record.previewUrl}
          deezerId={record.deezerId}
          song={record.song}
          artist={record.artist}
          onPickVideo={handlePickVideo}
          videoBox={videoBox}
          onVideoShow={setVideoOn}
        />
        {videoError && <p className='detail-error' role='alert'>{videoError}</p>}

        <p className='detail-stamp'>
          작성 {stamp(record.createdAt)}
          {record.updatedAt !== record.createdAt && ` · 수정 ${stamp(record.updatedAt)}`}
        </p>

        <div className='detail-actions'>
          <Button variant='secondary' to={`/write?edit=${record.id}`}>
            <Pencil size={16} />
            수정
          </Button>
          <Button variant='danger-outline' onClick={() => setShowDelete(true)}>
            <Trash2 size={16} />
            삭제
          </Button>
        </div>
      </div>

      {showDelete && (
        <DeleteModal
          record={record}
          deleting={deleting}
          error={deleteError}
          onCancel={closeDelete}
          onConfirm={handleDelete}
        />
      )}
    </article>
  )
}

export default DetailCard
