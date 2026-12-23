import React, { useState } from 'react'
import MonthNav from '../components/MonthNav'
import Segmented from '../components/Segmented'
import { useRecords } from '../contexts/RecordsContext'
import { toMonthKey, toDateKey, fromDateKey, getWeekStart, formatWeekRange } from '../lib/date'
import MonthPlaylist from './timeline/MonthPlaylist'
import { Search } from 'lucide-react'
import Chip from '../components/Chip'
import { GENRES } from '../constants/taxonomy'
import WeekGroup from './timeline/WeekGroup'
import { byDateThenCreated, firstPerDay } from '../lib/records'
import Button from '../components/Button'
import './Timeline.css'

const VIEWS = [
  { label: '달력', to: '/calendar' },
  { label: '타임라인', to: '/timeline' },
]

const FILTERS = ['전체', ...GENRES]

const Timeline = () => {
  const { records } = useRecords()
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth() + 1)

  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('전체')

  const monthRecords = records
    .filter((r) => r.date.startsWith(toMonthKey(year, month)))
    .toSorted((a, b) => b.date.localeCompare(a.date) || byDateThenCreated(a, b)) // 최근 날짜부터, 같은 날은 먼저 등록한 곡부터

  const keyword = query.trim().toLowerCase()
  const shownRecords = monthRecords.filter((r) => {
    const genreOk = genre === '전체' || r.genre === genre
    const text = `${r.song} ${r.artist} ${r.story}`.toLowerCase()
    const queryOk = keyword === '' || text.includes(keyword)
    return genreOk && queryOk
  })

  // 카드는 날짜마다 하나: 검색 · 장르에 맞는 그날 첫 곡 + 그날 전체 곡 수(+N곡 배지)
  const dayCards = firstPerDay(shownRecords)
    .map((r) => ({ ...r, dayCount: monthRecords.filter((m) => m.date === r.date).length }))
    .toSorted((a, b) => b.date.localeCompare(a.date))

  const resetFilter = () => {
    setQuery('')
    setGenre('전체')
  }

  const thisWeekKey = toDateKey(getWeekStart(today))
  const lastWeekStart = getWeekStart(today)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekKey = toDateKey(lastWeekStart)

  const weeks = []
  dayCards.forEach((r) => {
    const start = getWeekStart(fromDateKey(r.date))
    const key = toDateKey(start)
    const last = weeks[weeks.length - 1]
    if (last && last.key === key) {
      last.records.push(r)
    } else {
      weeks.push({ key, start, records: [r] })
    }
  })

  const goPrev = () => {
    if (month === 1) {
      setYear(year - 1)
      setMonth(12)
    } else {
      setMonth(month - 1)
    }
  }

  const goNext = () => {
    if (month === 12) {
      setYear(year + 1)
      setMonth(1)
    } else {
      setMonth(month + 1)
    }
  }

  return (
    <div className='timeline-page'>
      <div className='timeline-head'>
        <MonthNav year={year} month={month} onPrev={goPrev} onNext={goNext} />
        <Segmented items={VIEWS} />
      </div>
      <MonthPlaylist month={month} monthRecords={monthRecords} />
      <div className='timeline-tools'>
        <div className='timeline-search'>
          <label htmlFor='timeline-q' className='timeline-search-label'>검색</label>
          <div className='timeline-search-box'>
            <Search size={18} className='timeline-search-icon' aria-hidden='true' />
            <input
              id='timeline-q'
              type='search'
              className='timeline-search-input'
              placeholder='곡명, 아티스트, 이야기로 검색'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className='timeline-filter' role='group' aria-label='장르 필터'>
          {FILTERS.map((g) => (
            <Chip key={g} variant='filter' selected={genre === g} onClick={() => setGenre(g)}>
              {g}
            </Chip>
          ))}
        </div>
      </div>
      {shownRecords.length === 0 ? (
        <div className='timeline-empty'>
          <p className='timeline-empty-text'>
            {monthRecords.length === 0
              ? '이번 달은 아직 남긴 기록이 없어요'
              : '찾는 기록이 없어요. 검색어나 장르를 바꿔 보세요'}
          </p>
          {monthRecords.length === 0 ? (
            <Button to='/write'>기록 쓰기</Button>
          ) : (
            <Button variant='secondary' onClick={resetFilter}>전체 보기</Button>
          )}
        </div>
      ) : (
        <div className='timeline-list'>
          {weeks.map((w) => (
            <WeekGroup
              key={w.key}
              label={w.key === thisWeekKey ? '이번 주' : w.key === lastWeekKey ? '지난주' : ''}
              range={formatWeekRange(w.start)}
              records={w.records}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Timeline