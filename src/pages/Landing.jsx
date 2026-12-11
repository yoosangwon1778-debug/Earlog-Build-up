import LandingHeader from './landing/LandingHeader'
import LandingHero from './landing/LandingHero'
import LandingWeek from './landing/LandingWeek'
import './Landing.css'

const Landing = () => {
    return (
        <div className='landing'>
            <LandingHeader />
            <main>
                <LandingHero />
                <LandingWeek />
                {/* 기능 카드 → 한 달 결산 → 시작하기 순서로 채움 */}
            </main>
        </div>
    )
}

export default Landing
