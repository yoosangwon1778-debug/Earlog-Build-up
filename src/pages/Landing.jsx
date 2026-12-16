// 7
import LandingHeader from './landing/LandingHeader'
import LandingHero from './landing/LandingHero'
import LandingWeek from './landing/LandingWeek'
import LandingFeatures from './landing/LandingFeatures'
import LandingReport from './landing/LandingReport'
import LandingStart from './landing/LandingStart'
import LandingFooter from './landing/LandingFooter'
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
                <LandingStart />
            </main>
            <LandingFooter />
        </div>
    )
}

export default Landing
