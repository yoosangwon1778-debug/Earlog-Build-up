// 랜딩 6. 오늘 들은 노래, 남겨 볼까요?: 모눈종이 카드 + 입력창
import QuestionForm from './QuestionForm'
import StartDecor from './StartDecor'
import './LandingStart.css'

const LandingStart = () => {
    return (
        <section className='landing-start' aria-label='시작하기'>
            <div className='landing-container'>
                <div className='landing-start-card'>
                    <StartDecor />
                    <div className='landing-start-content'>
                        <span className='landing-start-hand'>2026. 11. 20 — 오늘의 한 곡은?</span>
                        <h2>
                            <span className='landing-start-highlight'>오늘 들은 노래, 남겨 볼까요?</span>
                        </h2>
                        <p>가입은 1분, 첫 기록은 오늘 바로 남길 수 있어요.</p>
                        <QuestionForm
                            id='start-question'
                            placeholder='곡명이나 가수를 적어 보세요'
                            buttonText='무료로 시작하기'
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default LandingStart
