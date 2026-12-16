import CoverArt from './CoverArt'
import './CoverCard.css'

// 커버 + 곡명 · 날짜 + 아랫줄(가수 · 분위기)
const CoverCard = ({ mood, title, date, sub, size = 200, radius = 10 }) => {
    return (
        <div className='cover-card' style={{ width: size }}>
            <CoverArt mood={mood} size={size} radius={radius} />
            <div className='cover-card-head'>
                <strong className='cover-card-title'>{title}</strong>
                {date && <span className='cover-card-date'>{date}</span>}
            </div>
            {sub && <span className='cover-card-sub'>{sub}</span>}
        </div>
    )
}

export default CoverCard
