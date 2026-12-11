import MoodBar from '../../components/MoodBar'
import ReportCalendar from './ReportCalendar'
import './LandingReport.css'

// 랜딩 예시: 11월에 기록한 날 → 분위기 (12일)
const NOV_RECORDS = {
    1: 'CALM', 2: 'FLUTTER', 4: 'EXCITED', 7: 'CALM', 8: 'FOCUS', 10: 'GLOOMY',
    13: 'CALM', 14: 'FLUTTER', 16: 'CALM', 17: 'EXCITED', 18: 'FOCUS', 19: 'CALM',
}

// 분위기 막대 숫자는 기록에서 세기 (따로 적지 않음)
const moodCounts = {}
Object.values(NOV_RECORDS).forEach((mood) => {
    moodCounts[mood] = (moodCounts[mood] || 0) + 1
})
const total = Object.keys(NOV_RECORDS).length

const LandingReport = () => {
    return (
        <section id='report' className='landing-report'>
            <div className='landing-container landing-report-inner'>
                <div className='landing-report-text'>
                    <span className='landing-report-label'>11월 결산</span>
                    <h2>
                        한 달이 지나면,
                        <br />
                        이런 게 남아요
                    </h2>
                    <p className='landing-report-desc'>
                        따로 정리하지 않아도 돼요. 한 달 동안 남긴 노래로 Earlog가 나만의 월간 리포트를 만들어요.
                    </p>

                    <dl className='landing-report-stats'>
                        <div>
                            <dt>이번 달에 남긴 노래</dt>
                            <dd className='landing-report-num'>{total}곡</dd>
                        </div>
                        <div>
                            <dt>가장 길게 이어 쓴 기록</dt>
                            <dd className='landing-report-num'>4일</dd>
                        </div>
                        <div>
                            <dt>가장 많이 들은 장르 · 5곡</dt>
                            <dd className='landing-report-genre'>발라드</dd>
                        </div>
                    </dl>

                    <div className='landing-report-card'>
                        <strong>이번 달의 분위기</strong>
                        <MoodBar counts={moodCounts} />
                        <p>11월은 잔잔한 노래가 가장 많았어요. 가장 자주 남긴 가수는 아이유(3곡)예요.</p>
                    </div>
                </div>

                <ReportCalendar records={NOV_RECORDS} today={20} count={total} />
            </div>
        </section>
    )
}

export default LandingReport
