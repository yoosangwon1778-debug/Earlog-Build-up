import { MOODS } from '../../constants/taxonomy'
import './MonthReport.css'

const getLongestStreak = (monthRecords) => {
  // 하루에 곡이 여러 개여도 날짜는 한 번만 셈 (Set으로 겹친 날짜 빼기)
  const days = [...new Set(monthRecords.map((r) => Number(r.date.slice(8))))].sort((a, b) => a - b)
  let best = 0
  let run = 0
  let prev = 0
  days.forEach((day) => {
    if (day === prev + 1) {
      run = run + 1
    } else {
      run = 1
    }
    if (run > best) {
      best = run
    }
    prev = day
  })
  return best
}

const getTopGenre = (monthRecords) => {
  const counts = {}
  monthRecords.forEach((r) => {
    counts[r.genre] = (counts[r.genre] || 0) + 1
  })
  const sorted = Object.keys(counts).sort((a, b) => counts[b] - counts[a])
  return sorted[0] || '-'
}

const MonthReport = ({ month, monthRecords }) => {
  const streak = getLongestStreak(monthRecords)
  const topGenre = getTopGenre(monthRecords)
  const moodCounts = MOODS.map((m) => ({
    ...m,
    count: monthRecords.filter((r) => r.mood === m.id).length,
  }))

  return (
    <section className='month-report'>
      <h2 className='month-report-title'>{month}월 리포트</h2>

      <dl className='month-report-stats'>
        <div className='month-report-stat'>
          <dd className='stat-value'>{monthRecords.length}</dd>
          <dt className='stat-label'>기록한 곡</dt>
        </div>
        <div className='month-report-stat'>
          <dd className='stat-value'>
            {streak}<span className='stat-unit'>일</span>
          </dd>
          <dt className='stat-label'>최장 연속</dt>
        </div>
        <div className='month-report-stat'>
          <dd className='stat-value stat-text'>{topGenre}</dd>
          <dt className='stat-label'>많이 들은 장르</dt>
        </div>
      </dl>

      <p className='month-report-sub'>이번 달 분위기</p>
      <div className='month-mood-bar'>
        {moodCounts.map((m) => (
          m.count > 0 && (
            <span key={m.id} style={{ flex: m.count, background: m.a }} />
          )
        ))}
      </div>
      <ul className='month-mood-legend'>
        {moodCounts.map((m) => (
          <li key={m.id}>
            <span className='legend-dot' style={{ background: m.a }} />
            {m.label} {m.count}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default MonthReport