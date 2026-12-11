import LandingHeader from './landing/LandingHeader'
import LandingHero from './landing/LandingHero'
import LandingWeek from './landing/LandingWeek'
import LandingFeatures from './landing/LandingFeatures'
import LandingReport from './landing/LandingReport'
import './Landing.css'

const Landing = () => {
    return (
        <div className='landing'>
            <LandingHeader />
            <main>
                <LandingHero />
                <LandingWeek />
                <LandingFeatures />
                <LandingReport />
                {/* 시작하기 순서로 채움 */}
            </main>
        </div>
    )
}

export default Landing
