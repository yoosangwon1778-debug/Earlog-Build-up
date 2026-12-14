import logo from '../../assets/logo.svg'
import './LandingFooter.css'

// 푸터만 1200px 틀(.landing-container) 없이 화면 양 끝 정렬
const LandingFooter = () => {
    return (
        <footer className='landing-footer'>
            <img src={logo} alt='Earlog' />
            <p>생성형 AI 프론트엔드 개발자 과정 빌드업 프로젝트</p>
        </footer>
    )
}

export default LandingFooter
