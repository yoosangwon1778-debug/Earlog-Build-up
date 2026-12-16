import React, { useState } from 'react'
import { toDateKey, fromDateKey, formatHeadDate, toStamp } from '../lib/date'
import { useRecords } from '../contexts/RecordsContext'
import PhotoDrop from './write/PhotoDrop'
import AuthField from './auth/AuthField'
import Chip from '../components/Chip'
import { REGIONS, GENRES, MAX_TAGS } from '../constants/taxonomy'
import MoodPicker from './write/MoodPicker'
import SongSearch from './write/SongSearch'
import { getYoutubeId, toWatchUrl, youtubeThumb } from '../lib/youtube'
import VideoSearch from '../components/VideoSearch'
import { X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import './Write.css'

const Write = () => {
  const [searchParams] = useSearchParams()
  const editDate = searchParams.get('date')
  const { records, saveRecord } = useRecords()
  const editing = records.find((r) => r.date === editDate)
  const [form, setForm] = useState(() => {
    // 달력에서 빈 날을 누르면 ?date=2026-12-20 으로 와서 그 날짜로 시작 (모양이 이상하면 오늘)
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(editDate || '') ? editDate : toDateKey(new Date())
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
    return editing ? { ...blank, ...editing } : blank
  })
  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()
  const existing = records.find((r) => r.date === form.date)
  const isEditing = editing && form.date === editing.date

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
      artist: track.artist,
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

  const handleSubmit = (e) => {
    e.preventDefault()

    const next = {}
    if (!form.song.trim()) next.song = '곡명을 적어 주세요'
    if (!form.artist.trim()) next.artist = '아티스트를 적어 주세요'
    if (form.musicUrl.trim() && !getYoutubeId(form.musicUrl)) next.musicUrl = '유튜브 링크를 확인해 주세요'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const now = toStamp(new Date())
    saveRecord({
      ...form,
      song: form.song.trim(),
      artist: form.artist.trim(),
      story: form.story.trim(),
      musicUrl: form.musicUrl.trim(),
      id: existing?.id || `r-${form.date}`,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    })
    navigate(`/record/${form.date}`)
  }

  return (
    <div className='write-page'>
      <div className='write-head'>
        <div>
          <p className='write-date'>{formatHeadDate(fromDateKey(form.date))}</p>
          <h1 className='write-title'>{isEditing ? '기록 수정하기' : '노래 기록하기'}</h1>
        </div>
        <p className='write-note'>하루에 한 곡만 남길 수 있어요 · 같은 날짜는 수정으로 바뀌어요</p>
      </div>
      <form className='write-body' onSubmit={handleSubmit}>
        <PhotoDrop value={form.photoUrl} onChange={(url) => update('photoUrl', url)} />
        <div className='write-card'>
          {existing && !isEditing && (
            <p className='write-exists'>
              이 날짜에는 이미 「{existing.song}」 기록이 있어요. 저장하면 이 기록으로 바뀌어요.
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
            />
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
          <div className='write-actions'>
            <Button variant='secondary' to={isEditing ? `/record/${editing.date}` : '/calendar'}>취소</Button>
            <Button type='submit'>저장하기</Button>
          </div>
        </div>
      </form>
    </div>
  )
}


const WritePage = () => {
  const [searchParams] = useSearchParams()
  return <Write key={searchParams.get('date') || 'new'} />
}

export default WritePage