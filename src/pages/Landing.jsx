import LandingHeader from './landing/LandingHeader'
import LandingHero from './landing/LandingHero'
import LandingWeek from './landing/LandingWeek'
import LandingFeatures from './landing/LandingFeatures'
import './Landing.css'

const Landing = () => {
    return (
        <div className='landing'>
            <LandingHeader />
            <main>
                <LandingHero />
                <LandingWeek />
                <LandingFeatures />
                {/* 한 달 결산 → 시작하기 순서로 채움 */}
            </main>
        </div>
    )
}

export default Landing
