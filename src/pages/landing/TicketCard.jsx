// 랜딩 2 · 6. NOW PLAYING 티켓 (히어로 밤편지 No.12 · 시작하기 ??? No.13)
import { MOODS } from '../../constants/taxonomy'
import './TicketCard.css'

const TicketCard = ({ title, meta, date, no, mood = 'CALM', className = '' }) => {
    const moodInfo = MOODS.find((m) => m.id === mood) || MOODS[0]

    return (
        <div className={`ticket ${className}`}>
            <div className='ticket-body'>
                <span className='ticket-label'>NOW PLAYING</span>
                <strong className='ticket-title'>{title}</strong>
                {meta && <span className='ticket-meta'>{meta}</span>}
                <span className='ticket-date'>{date}</span>
            </div>
            <div className='ticket-stub' style={{ backgroundColor: moodInfo.a }}>
                <span>{no}</span>
            </div>
        </div>
    )
}

export default TicketCard
