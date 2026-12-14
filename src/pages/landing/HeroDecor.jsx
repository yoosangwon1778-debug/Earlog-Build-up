// 랜딩 2. 히어로 오른쪽 콜라주: 폴라로이드 · 티켓 · 잔잔 스티커 · 해시태그 · 화살표
import TicketCard from './TicketCard'
import './HeroDecor.css'

const HeroDecor = () => {
    return (
        <div
            className='hero-decor'
            role='img'
            aria-label='다이어리 한 장: 테이프로 붙인 퇴근 버스 사진, 밤편지 티켓, 잔잔 스티커와 손글씨 메모'
        >
            <div className='hero-polaroid'>
                <div className='hero-scene'>
                    <span className='hero-light hero-light-1'></span>
                    <span className='hero-light hero-light-2'></span>
                    <span className='hero-light hero-light-3'></span>
                    <span className='hero-horizon'></span>
                </div>
                <span className='hero-caption'>퇴근 버스 창밖이 조용했던 날</span>
                <span className='hero-tape'></span>
            </div>

            <TicketCard
                className='hero-ticket'
                title='밤편지'
                meta='아이유 · K · 발라드'
                date='2026. 11. 19 WED'
                no='No.12'
                mood='CALM'
            />

            <span className='hero-sticker'>
                <span className='hero-sticker-mood'>잔잔</span>
                <span className='hero-sticker-label'>오늘의 분위기</span>
            </span>

            <span className='hero-hashtag'>#퇴근길 #새벽</span>

            <svg className='hero-arrow' width='140' height='90' viewBox='0 0 140 90'>
                <path d='M6 60 C 40 86, 92 80, 128 30' />
                <path d='M112 28 L130 26 L126 44' />
            </svg>
        </div>
    )
}

export default HeroDecor
