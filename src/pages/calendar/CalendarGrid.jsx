import { getMonthCells } from '../../lib/date'
import CalendarCell from './CalendarCell'
import { firstPerDay } from '../../lib/records'
import './CalendarGrid.css'

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const CalendarGrid = ({ year, month, monthRecords, todayKey }) => {
    const cells = getMonthCells(year, month)
    const firsts = firstPerDay(monthRecords) // 날짜마다 처음 등록한 곡 + 그날 곡 수

    return (
        <section className='calendar-grid-wrap' aria-label={`${year}년 ${month}월 달력`}>
            <ul className='calendar-weekdays'>
                {WEEKDAYS.map((w) => (
                    <li key={w} className={w === 'SUN' ? 'is-sunday' : ''}>{w}</li>
                ))}
            </ul>
            <ol className='calendar-grid'>
                {cells.map((cell) => (
                    <CalendarCell
                        key={cell.key}
                        cell={cell}
                        record={firsts.find((r) => r.date === cell.key)}
                        isToday={cell.key === todayKey}
                    />
                ))}
            </ol>
        </section>
    )
}

export default CalendarGrid