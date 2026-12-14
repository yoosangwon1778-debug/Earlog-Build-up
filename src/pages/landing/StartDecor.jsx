import TicketCard from './TicketCard'
import './StartDecor.css'

// 시작하기 카드 둘레 장식: 아직 비어 있는 "오늘" 기록
const StartDecor = () => {
    return (
        <div className='start-decor' aria-hidden='true'>
            <div className='start-polaroid'>
                <span className='start-polaroid-tape' />
                <div className='start-polaroid-empty'>
                    <span className='start-polaroid-plus'>+</span>
                    <span>오늘의 장면</span>
                </div>
                <span className='start-polaroid-date'>2026. 11. 20</span>
            </div>

            <TicketCard
                className='start-ticket'
                title='???'
                date='2026. 11. 20 FRI'
                no='No.13'
                mood='FLUTTER'
            />

            <span className='start-sticker'>
                오늘의
                <br />
                분위기?
            </span>
            <span className='start-hashtag'>#오늘의_한_곡</span>
        </div>
    )
}

export default StartDecor
