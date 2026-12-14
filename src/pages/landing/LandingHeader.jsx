// 랜딩 1. 헤더: 로고 + 기능 · 월간 리포트 · 로그인 · 무료로 시작하기
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import logo from '../../assets/logo.svg'
import './LandingHeader.css'

const LandingHeader = () => {
    return (
        <header className='landing-header'>
            <div className='landing-container landing-header-inner'>
                <Link to='/' className='landing-header-logo' aria-label='Earlog 홈'>
                    <img src={logo} alt='Earlog' />
                </Link>
                <nav className='landing-header-nav' aria-label='주요 메뉴'>
                    <a href='#features'>기능</a>
                    <a href='#report'>월간 리포트</a>
                    <Link to='/login'>로그인</Link>
                    <Button variant='invert' to='/signup'>무료로 시작하기</Button>
                </nav>
            </div>
        </header>
    )
}

export default LandingHeader
