import LandingHeader from './landing/LandingHeader'
import './Landing.css'

const Landing = () => {
    return (
        <div className='landing'>
            <LandingHeader />
            <main>
                {/* 히어로 → 이번 주 → 기능 카드 → 한 달 결산 → 시작하기 순서로 채움 */}
            </main>
        </div>
    )
}

export default Landing
