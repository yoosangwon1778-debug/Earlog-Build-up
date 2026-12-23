import { useState } from 'react'
import MonthNav from '../components/MonthNav'
import Segmented from '../components/Segmented'
import YesterdayCard from './calendar/YesterdayCard'
import { useRecords } from '../contexts/RecordsContext'
import MonthReport from './calendar/MonthReport'
import { toDateKey, toMonthKey } from '../lib/date'
import { recordsOn } from '../lib/records'
import CalendarGrid from './calendar/CalendarGrid'
import { useLocation } from 'react-router-dom'
import './Calendar.css'

const VIEWS = [
  { label: '달력', to: '/calendar' },
  { label: '타임라인', to: '/timeline' },
]

const Calendar = () => {
  const { records } = useRecords()
  const today = new Date()
  const location = useLocation()
  const [year, setYear] = useState(location.state?.year || today.getFullYear())
  const [month, setMonth] = useState(location.state?.month || today.getMonth() + 1)
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const yesterdayRecords = recordsOn(records, toDateKey(yesterday)) // 어제 곡들 (처음 등록한 곡이 맨 앞)
  const monthRecords = records.filter((r) => r.date.startsWith(toMonthKey(year, month)))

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
    <div className='calendar-page'>
      <div className='calendar-head'>
        <MonthNav year={year} month={month} onPrev={goPrev} onNext={goNext} />
        <Segmented items={VIEWS} />
      </div>
      <div className='calendar-top'>
        <YesterdayCard record={yesterdayRecords[0]} count={yesterdayRecords.length} date={yesterday} />
        <MonthReport month={month} monthRecords={monthRecords} />
      </div>
      <CalendarGrid year={year} month={month} monthRecords={monthRecords} todayKey={toDateKey(today)} />
    </div>
  )
}

export default Calendar