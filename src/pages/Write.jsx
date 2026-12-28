import React, { useEffect, useRef, useState } from 'react'
import { toDateKey, fromDateKey, formatHeadDate } from '../lib/date'
import { useRecords } from '../contexts/RecordsContext'
import { useAuth } from '../contexts/AuthContext'
import { uploadPhoto } from '../lib/api'
import { clearDraft, findDraft, saveDraft } from '../lib/draft'
import PhotoDrop from './write/PhotoDrop'
import AuthField from './auth/AuthField'
import Chip from '../components/Chip'
import { REGIONS, GENRES, MAX_TAGS } from '../constants/taxonomy'
import MoodPicker from './write/MoodPicker'
import SongSearch from './write/SongSearch'
import { getYoutubeId, toWatchUrl, youtubeThumb } from '../lib/youtube'
import { toArtistName } from '../lib/artist'
import { recordsOn } from '../lib/records'
import VideoSearch from '../components/VideoSearch'
import { X } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import './Write.css'

const SHOWN_FIELDS = ['date', 'song', 'artist', 'musicUrl', 'story', 'tags', 'photo', 'photoUrl']

const Write = () => {
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit') // 수정: ?edit=기록id
  const dateParam = searchParams.get('date') // 새로 쓰기: ?date=2026-12-20 (달력 빈 날 · 상세 화면 추가하기)
  const { records, saveRecord } = useRecords()
  const { user, expire } = useAuth()
  const editing = records.find((r) => String(r.id) === editId)
  const location = useLocation()
  const path = location.pathname + location.search
  const [draft] = useState(() => findDraft(user.id, path))
  const [form, setForm] = useState(() => {
    // ?date=가 있으면 그 날짜로 시작 (모양이 이상하면 오늘)
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(dateParam || '') ? dateParam : toDateKey(new Date())
    const blank = {
      date: startDate,
      song: '',
      artist: '',
      region: 'K',
      genre: '발라드',
      mood: 'CALM',
      story: '',
      photoUrl: '',
      tags: [],
      coverUrl: '',
      musicUrl: '',
      previewUrl: '',
      deezerId: '', // Deezer 곡이면 미리듣기 주소 대신 곡 번호 (재생할 때 주소를 새로 받음)
    }
    return { ...blank, ...editing, ...draft?.form }
  })
  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState({})
  const [newPhoto, setNewPhoto] = useState(null)
  const [readingPhoto, setReadingPhoto] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState('')
  const savingRef = useRef(false)
  const aliveRef = useRef(true)
  const navigate = useNavigate()
  const isEditing = Boolean(editing)
  // 이 날짜에 이미 있는 기록 (지금 고치는 기록은 빼고) → 저장하면 그 아래에 이어서 쌓임
  const sameDay = recordsOn(records, form.date).filter((r) => r.id !== editing?.id)
  // 취소: 고치던 기록 · 추가하려던 날의 상세 화면으로, 아니면 달력으로
  const backDate = editing?.date || (dateParam && recordsOn(records, dateParam).length > 0 ? dateParam : '')
  const cancelTo = backDate ? `/record/${backDate}` : '/calendar'

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!newPhoto) return
    return () => URL.revokeObjectURL(newPhoto.url)
  }, [newPhoto])

  const clearPhotoErrors = () => setErrors((prev) => ({ ...prev, photo: undefined, photoUrl: undefined }))

  const pickPhoto = (blob) => {
    setNewPhoto({ blob, url: URL.createObjectURL(blob) })
    clearPhotoErrors()
  }

  const removePhoto = () => {
    setNewPhoto(null)
    setForm((prev) => ({ ...prev, photoUrl: '' }))
    clearPhotoErrors()
  }

  const update = (key, value) => {
    setForm({ ...form, [key]: value })
  }

  // 영상 찾기에서 고르면 주소를 채우고, 남아 있던 링크 오류 문구는 지움
  const pickVideo = (video) => {
    update('musicUrl', toWatchUrl(video.id))
    setErrors({ ...errors, musicUrl: undefined })
  }
  const videoId = getYoutubeId(form.musicUrl)

  // 검색에서 곡을 고르면 곡명 · 아티스트 · 커버 · 미리듣기를 한 번에 채움
  const pickTrack = (track) => {
    setForm({
      ...form,
      song: track.title,
      artist: toArtistName(track.artist), // 'IU' → '아이유'처럼 Earlog에서 쓰는 이름으로
      coverUrl: track.coverUrl,
      previewUrl: track.previewUrl,
      deezerId: track.deezerId,
    })
  }

  const isTagFull = form.tags.length >= MAX_TAGS
  const addTag = () => {
    const name = tagInput.trim().replace(/^#/, '')
    if (!name || isTagFull) return
    if (!form.tags.includes(name)) {
      update('tags', [...form.tags, name])
    }
    setTagInput('')
  }

  const onTagKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag()
    }
  }

  const removeTag = (target) => {
    update('tags', form.tags.filter((t) => t !== target))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (savingRef.current || readingPhoto) return
    setFailed('')

    const next = {}
    if (!form.song.trim()) next.song = '곡명을 적어 주세요'
    if (!form.artist.trim()) next.artist = '아티스트를 적어 주세요'
    if (form.musicUrl.trim() && !getYoutubeId(form.musicUrl)) next.musicUrl = '유튜브 링크를 확인해 주세요'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    savingRef.current = true
    setSaving(true)
    let current = form
    let photoLeft = Boolean(newPhoto)
    try {
      if (newPhoto) {
        current = { ...form, photoUrl: await uploadPhoto(newPhoto.blob) }
        photoLeft = false
        setForm(current)
        setNewPhoto(null)
      }
      const saved = await saveRecord({
        ...current,
        song: current.song.trim(),
        artist: current.artist.trim(),
        story: current.story.trim(),
        musicUrl: current.musicUrl.trim(),
        coverChecked: true, // 사용자가 직접 저장한 기록 → 커버 자동 채우기 대상에서 빼기 ('커버 빼기' 존중)
      })
      clearDraft()
      if (aliveRef.current) navigate(`/record/${saved.date}`, { state: { focusId: saved.id } }) // 상세 화면에서 이 카드로 스크롤
    } catch (error) {
      if (error.status === 401) {
        expire(user.id, () => saveDraft({ userId: user.id, path, editId, form: current, photoLeft }))
        return
      }
      const hidden = Object.keys(error.fields).filter((name) => !SHOWN_FIELDS.includes(name))
      setErrors(error.fields)
      if (error.status === 404) setFailed('수정할 기록을 찾지 못했어요. 다른 창에서 삭제했을 수 있어요')
      else if (Object.keys(error.fields).length === 0) setFailed(error.message)
      else if (hidden.length > 0) setFailed(hidden.map((name) => error.fields[name]).join(' · '))
      else setFailed('저장하지 못했어요. 표시된 칸을 확인해 주세요')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  if (editId && !editing) {
    return (
      <div className='write-page'>
        <p className='write-restored' role='alert'>수정할 기록을 찾지 못했어요. 이미 삭제한 기록일 수 있어요.</p>
        <div className='write-actions'>
          <Button to='/calendar'>달력으로</Button>
        </div>
      </div>
    )
  }

  return (
    <div className='write-page'>
      <div className='write-head'>
        <div>
          <p className='write-date'>{formatHeadDate(fromDateKey(form.date))}</p>
          <h1 className='write-title'>{isEditing ? '기록 수정하기' : '노래 기록하기'}</h1>
        </div>
        <p className='write-note'>하루에 여러 곡을 기록할 수 있어요 · 달력에는 그날 처음 기록한 곡이 보여요</p>
      </div>
      {draft && (
        <p className='write-restored' role='status'>
          로그인이 풀리기 전에 쓰던 글을 되살렸어요. 아직 저장된 것은 아니에요.
          {draft.photoLeft && ' 새로 고른 사진은 보관하지 못했으니 다시 골라 주세요.'}
        </p>
      )}
      <form className='write-body' onSubmit={handleSubmit} inert={saving}>
        <PhotoDrop
          value={newPhoto?.url || form.photoUrl}
          onPick={pickPhoto}
          onRemove={removePhoto}
          onReading={setReadingPhoto}
          serverError={errors.photo || errors.photoUrl}
        />
        <div className='write-card'>
          {!isEditing && sameDay.length > 0 && (
            <p className='write-exists'>
              이 날짜에는 이미 「{sameDay[0].song}」{sameDay.length > 1 && ` 외 ${sameDay.length - 1}곡`}이 있어요. 저장하면 그 아래에 이어서 쌓여요.
            </p>
          )}
          <SongSearch
            song={form.song}
            artist={form.artist}
            coverUrl={form.coverUrl}
            previewUrl={form.previewUrl}
            deezerId={form.deezerId}
            onPick={pickTrack}
            onClearCover={() => update('coverUrl', '')}
          />
          <div className='write-row'>
            <AuthField
              id='date'
              label='날짜'
              type='date'
              value={form.date}
              onChange={(e) => e.target.value && update('date', e.target.value)}
              error={errors.date}
            />
            <AuthField
              id='song'
              label='곡명'
              placeholder='노래 제목'
              value={form.song}
              onChange={(e) => update('song', e.target.value)}
              error={errors.song}
            />
            <AuthField
              id='artist'
              label='아티스트'
              placeholder='가수 이름'
              value={form.artist}
              onChange={(e) => update('artist', e.target.value)}
              error={errors.artist}
            />
          </div>
          <fieldset className='write-group'>
            <legend className='write-legend'>
              지역 · 장르 <span className='write-legend-sub'>· 각각 하나씩</span>
            </legend>
            <div className='write-chips' role='group' aria-label='지역'>
              {REGIONS.map((r) => (
                <Chip
                  key={r.id}
                  variant='filter'
                  selected={form.region === r.id}
                  onClick={() => update('region', r.id)}
                >
                  {r.label}
                </Chip>
              ))}
            </div>
            <div className='write-chips' role='group' aria-label='장르'>
              {GENRES.map((g) => (
                <Chip
                  key={g}
                  variant='filter'
                  selected={form.genre === g}
                  onClick={() => update('genre', g)}
                >
                  {g}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset className='write-group'>
            <legend className='write-legend'>노래 분위기</legend>
            <MoodPicker value={form.mood} onChange={(id) => update('mood', id)} />
          </fieldset>
          <div className='write-field'>
            <label htmlFor='musicUrl' className='write-label'>
              전곡 영상 <span className='write-legend-sub'>· YouTube, 선택 · 찾아서 고르거나 주소를 붙여 넣어요</span>
            </label>
            <input
              id='musicUrl'
              type='text'
              inputMode='url'
              className={errors.musicUrl ? 'write-input is-error' : 'write-input'}
              placeholder='https://youtu.be/… 영상 주소를 붙여 넣어요'
              value={form.musicUrl}
              onChange={(e) => update('musicUrl', e.target.value)}
              aria-invalid={errors.musicUrl ? 'true' : undefined}
              aria-describedby={errors.musicUrl ? 'musicUrl-err' : undefined}
            />
            {errors.musicUrl && <p className='write-error' id='musicUrl-err'>{errors.musicUrl}</p>}
            {videoId ? (
              <div className='write-video-picked'>
                <img className='write-video-thumb' src={youtubeThumb(videoId)} alt='' />
                <p className='write-video-text'>전곡 영상이 연결됐어요 · 상세 화면에서 재생돼요</p>
                <button type='button' className='write-video-remove' onClick={() => update('musicUrl', '')}>
                  <X size={14} aria-hidden='true' />
                  빼기
                </button>
              </div>
            ) : (
              <VideoSearch
                song={form.song}
                artist={form.artist}
                onPick={pickVideo}
              />
            )}
          </div>
          <div className='write-field'>
            <label htmlFor='story' className='write-label'>이야기</label>
            <textarea
              id='story'
              className='write-textarea'
              rows={5}
              placeholder='왜 오늘 이 노래였나요? 그날 있었던 일을 자유롭게 적어요.'
              value={form.story}
              onChange={(e) => update('story', e.target.value)}
              aria-invalid={errors.story ? 'true' : undefined}
              aria-describedby={errors.story ? 'story-err' : undefined}
            />
            {errors.story && <p className='write-error' id='story-err'>{errors.story}</p>}
          </div>
          <div className='write-field'>
            <label htmlFor='tag' className='write-label'>
              상황 태그 <span className='write-legend-sub'>· 최대 {MAX_TAGS}개</span>
            </label>
            <input
              id='tag'
              type='text'
              className='write-input'
              placeholder={isTagFull ? `태그는 ${MAX_TAGS}개까지 넣을 수 있어요` : '쉼표나 엔터로 추가 (예: 퇴근길, 새벽)'}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={onTagKeyDown}
              disabled={isTagFull}
            />
            {errors.tags && <p className='write-error'>{errors.tags}</p>}
            {form.tags.length > 0 && (
              <div className='write-chips'>
                {form.tags.map((t) => (
                  <Chip key={t} variant='tag' onRemove={() => removeTag(t)}>
                    {t}
                  </Chip>
                ))}
              </div>
            )}
          </div>
          {failed && <p className='write-failed' role='alert'>{failed}</p>}
          <div className='write-actions'>
            <Button variant='secondary' to={cancelTo} onClick={clearDraft}>취소</Button>
            <Button type='submit' disabled={saving || readingPhoto}>{saving ? '저장하는 중…' : '저장하기'}</Button>
          </div>
        </div>
      </form>
    </div>
  )
}


const WritePage = () => {
  const [searchParams] = useSearchParams()
  return <Write key={searchParams.get('edit') || searchParams.get('date') || 'new'} />
}

export default WritePage