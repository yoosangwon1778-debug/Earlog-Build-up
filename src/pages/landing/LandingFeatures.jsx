import CoverArt from '../../components/CoverArt'
import { MOODS } from '../../constants/moods'
import './LandingFeatures.css'

// 기능 카드 4장: 커버 색 = 분위기 색, 손글씨 색 = 그 분위기의 진한 색(b)
const FEATURES = [
    {
        mood: 'EXCITED',
        title: '하루 한 곡 기록',
        desc: '사진 한 장, 곡명과 가수, 그날의 분위기만 고르면 끝이에요.',
        hand: '하루에 딱 한 곡!',
    },
    {
        mood: 'CALM',
        title: '달력으로 한눈에',
        desc: '기록한 날은 분위기 색 커버로 채워져요. 타임라인으로 이어서 볼 수도 있어요.',
        hand: '한 달이 색으로 차요',
    },
    {
        mood: 'FLUTTER',
        title: '가수별, 장르별 보관함',
        desc: '발라드, 댄스, 인디… 국내·일본·해외로도 나눠서 모아 봐요.',
        hand: '알아서 정리돼요',
    },
    {
        mood: 'GLOOMY',
        title: '나만 보는 다이어리',
        desc: '내 기록은 로그인한 나만 봐요. 다른 사람에게 공개되지 않아요.',
        hand: '비밀 일기장처럼',
    },
]

const LandingFeatures = () => {
    return (
        <section id='features' className='landing-features'>
            <div className='landing-container'>
                <div className='landing-features-head'>
                    <h2>
                        듣고, 남기고,
                        <br />
                        다시 꺼내 보는 노래들
                    </h2>
                    <p>하루 한 곡만 남기면 나머지는 Earlog가 정리해요.</p>
                </div>
                <ul className='landing-features-grid'>
                    {FEATURES.map((f) => {
                        const moodInfo = MOODS.find((m) => m.id === f.mood)
                        return (
                            <li key={f.title} className='landing-feature'>
                                <CoverArt mood={f.mood} size={72} radius={12} />
                                <div className='landing-feature-text'>
                                    <h3>{f.title}</h3>
                                    <p>{f.desc}</p>
                                    <span className='landing-feature-hand' style={{ color: moodInfo.b }}>
                                        {f.hand}
                                    </span>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </section>
    )
}

export default LandingFeatures
