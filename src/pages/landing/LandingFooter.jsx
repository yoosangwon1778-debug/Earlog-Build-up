// 21
import logo from '../../assets/logo.svg'
import './LandingFooter.css'

const LandingFooter = () => {
    return (
        <footer className='landing-footer'>
            <img src={logo} alt='Earlog' />
            <p>생성형 AI 프론트엔드 개발자 과정 빌드업 프로젝트</p>
        </footer>
    )
}

export default LandingFooter
