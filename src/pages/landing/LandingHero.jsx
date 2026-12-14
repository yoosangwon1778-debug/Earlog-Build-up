// 랜딩 2. 히어로: 큰 제목 · "오늘 뭐 들었어?" 입력창 · 버튼 + 오른쪽 콜라주
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import QuestionForm from './QuestionForm'
import HeroDecor from './HeroDecor'
import './LandingHero.css'

const LandingHero = () => {
    return (
        <section className='landing-hero'>
            <div className='landing-container landing-hero-inner'>
                <div className='landing-hero-text'>
                    <h1>오늘의 한 곡으로<br />쌓이는 나만의<br />음악 다이어리</h1>
                    <p className='landing-hero-desc'>
                        그날 들은 노래와 장면을 날짜에 남기고, 가수별·장르별로 다시 꺼내 봐요.
                    </p>
                    <QuestionForm
                        id='hero-question'
                        label='오늘 뭐 들었어?'
                        defaultValue='밤편지 — 아이유'
                        buttonText='기록하기'
                        showMoods
                    />
                    <div className='landing-hero-actions'>
                        <Button variant='invert' to='/signup'>무료로 시작하기</Button>
                        <Link to='/login' className='landing-hero-login'>로그인하기</Link>
                        <p className='landing-hero-note'>
                            내 기록은 나만 볼 수 있어요. 카카오 계정으로 바로 가입할 수 있어요.
                        </p>
                    </div>
                </div>
                <HeroDecor />
            </div>
        </section>
    )
}

export default LandingHero
