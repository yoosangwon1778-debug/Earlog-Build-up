import CoverArt from '../../components/CoverArt'
import { MOODS } from '../../constants/moods'
import './ReportCalendar.css'

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
// 2026년 11월 1일은 일요일 → 앞 빈칸 없이 1일부터
const DAYS = Array.from({ length: 30 }, (_, i) => i + 1)

const ReportCalendar = ({ records, today, count }) => {
    return (
        <div
            className='report-cal'
            role='img'
            aria-label='11월 달력: 기록한 12일이 분위기 색 커버로 채워져 있고, 16일부터 19일까지 4일 연속 기록에 동그라미가 쳐져 있어요'
        >
            <span className='report-cal-tape' />
            <span className='report-cal-sticker'>
                <strong>{count}</strong>
                <span>곡 기록</span>
            </span>

            <div className='report-cal-head'>
                <span className='report-cal-month'>2026. 11</span>
                <span className='report-cal-note'>11월의 색</span>
            </div>
            <ul className='report-cal-legend'>
                {MOODS.map((m) => (
                    <li key={m.id}>
                        <span className='report-cal-dot' style={{ background: m.a }} />
                        {m.label}
                    </li>
                ))}
            </ul>

            <div className='report-cal-weekdays'>
                {WEEKDAYS.map((w) => (
                    <span key={w}>{w}</span>
                ))}
            </div>

            <div className='report-cal-grid'>
                {DAYS.map((day) => {
                    const mood = records[day]
                    if (mood) {
                        return (
                            <CoverArt key={day} mood={mood} size={64} radius={12}>
                                <span className='report-cal-num'>{day}</span>
                            </CoverArt>
                        )
                    }
                    if (day === today) {
                        return (
                            <span key={day} className='report-cal-day report-cal-today'>
                                <span className='report-cal-num'>{day}</span>
                                <span className='report-cal-today-hand'>오늘!</span>
                            </span>
                        )
                    }
                    return (
                        <span key={day} className='report-cal-day'>
                            <span className='report-cal-num'>{day}</span>
                        </span>
                    )
                })}

                {/* 16~19일 분홍 펜 동그라미 */}
                <svg className='report-cal-circle' width='306' height='90' viewBox='0 0 300 90' preserveAspectRatio='none'>
                    <path d='M14 50 C 8 16, 120 6, 260 10 C 300 14, 298 72, 250 80 C 150 90, 40 88, 16 66 C 8 58, 10 40, 26 30' />
                </svg>
                <span className='report-cal-streak'>
                    <svg width='34' height='44' viewBox='0 0 34 44'>
                        <path d='M6 40 C 10 24, 18 14, 26 6' />
                        <path d='M16 6 L27 5 L26 16' />
                    </svg>
                    4일 연속 기록!
                </span>
            </div>
        </div>
    )
}

export default ReportCalendar
