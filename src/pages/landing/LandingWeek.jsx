import CoverCard from '../../components/CoverCard'
import { MOODS } from '../../constants/moods'
import './LandingWeek.css'

// 랜딩 예시 데이터 (로그인 뒤 기록과 연결하지 않음)
const WEEK_SONGS = [
    { date: '11.16', title: '무릎', artist: '아이유', mood: 'CALM' },
    { date: '11.17', title: 'Supernova', artist: 'aespa', mood: 'EXCITED' },
    { date: '11.18', title: '작은 것들을 위한 시', artist: '방탄소년단', mood: 'FOCUS' },
    { date: '11.19', title: '밤양갱', artist: '비비', mood: 'CALM' },
]
const TODAY = '11.20'

const LandingWeek = () => {
    return (
        <section className='landing-week' aria-label='이번 주 기록'>
            <div className='landing-container'>
                <div className='landing-week-head'>
                    <h2>이번 주, 이렇게 남았어요</h2>
                    <span className='landing-week-note'>하루 한 장씩 쌓여요</span>
                </div>
                <div className='landing-week-list'>
                    {WEEK_SONGS.map((song) => {
                        const moodLabel = MOODS.find((m) => m.id === song.mood).label
                        return (
                            <CoverCard
                                key={song.date}
                                mood={song.mood}
                                title={song.title}
                                date={song.date}
                                sub={`${song.artist} · ${moodLabel}`}
                            />
                        )
                    })}
                    <div className='landing-week-today'>
                        <span className='landing-week-empty'>
                            <span className='landing-week-plus'>+</span>
                            <span className='landing-week-ask'>오늘은?</span>
                        </span>
                        <span className='landing-week-date'>{TODAY}</span>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default LandingWeek
