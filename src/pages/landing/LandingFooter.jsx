// 랜딩 7. 푸터: 로고 + 프로젝트 문구 (이것만 화면 양 끝 정렬)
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
