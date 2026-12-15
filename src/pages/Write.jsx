import React, { useState } from 'react'
import { toDateKey, fromDateKey, formatHeadDate } from '../lib/date'
import PhotoDrop from './write/PhotoDrop'
import AuthField from './auth/AuthField'
import Chip from '../components/Chip'
import { REGIONS, GENRES, MAX_TAGS } from '../constants/taxonomy'
import MoodPicker from './write/MoodPicker'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import './Write.css'

const Write = () => {
  const [form, setForm] = useState({
    date: toDateKey(new Date()),
    song: '',
    artist: '',
    region: 'K',
    genre: '발라드',
    mood: 'CALM',
    story: '',
    photoUrl: '',
    tags: [],
  })
  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()

  const update = (key, value) => {
    setForm({ ...form, [key]: value })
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
    setErrors(next)
    if (Object.keys(next).length > 0) return

    console.log('저장할 기록', form)
    navigate('/calendar')
  }

  return (
    <div className='write-page'>
      <div className='write-head'>
        <div>
          <p className='write-date'>{formatHeadDate(fromDateKey(form.date))}</p>
          <h1 className='write-title'>오늘의 노래 기록하기</h1>
        </div>
        <p className='write-note'>하루에 한 곡만 남길 수 있어요 · 같은 날짜는 수정으로 바뀌어요</p>
      </div>
      <form className='write-body' onSubmit={handleSubmit}>
        <PhotoDrop value={form.photoUrl} onChange={(url) => update('photoUrl', url)} />
        <div className='write-card'>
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
            <Button variant='secondary' to='/calendar'>취소</Button>
            <Button type='submit'>저장하기</Button>
          </div>
        </div>
      </form>
    </div>
  )
}


export default Write