import React from 'react'
import AuthLayout from './auth/AuthLayout'
import AuthIntro from './auth/AuthIntro'
import LoginCovers from './auth/LoginCovers'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import AuthField from './auth/AuthField'
import AuthHead from './auth/AuthHead'
const Login = () => {
  return (
    <AuthLayout
      intro={
        <AuthIntro
          greeting='다시 왔네요!'
          title={<>오늘 들은 노래,<br />잊기 전에 남겨요</>}
          desc='하루 한 곡을 기록하고, 가수별 · 장르별로 다시 꺼내 보는 음악 다이어리'
        >
          <LoginCovers />
        </AuthIntro>
      }
    >
      <AuthHead title='로그인' sub='다시 오셨네요. 오늘의 한 곡은 뭐였나요?' />
        <form className='auth-form'>
          <AuthField id='email' label='이메일' type='email' placeholder='you@example.com' />
          <AuthField id='pw' label='비밀번호' type='password' placeholder='비밀번호를 입력하세요' />
        </form>
        <div className='auth-actions'>
          <Button to='/calendar' full>로그인</Button>
          <div className='auth-divider' aria-hidden='true'>
            <span></span>또는<span></span>
          </div>
          <Button variant='kakao' to='/calendar' full>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='#191919' aria-hidden='true'>
              <path d='M12 3C6.48 3 2 6.58 2 11c0 2.83 1.84 5.31 4.6 6.72l-.94 3.43c-.08.3.26.54.52.37l4.1-2.72c.57.07 1.14.1 1.72.1 5.52 0 10-3.58 10-8S17.52 3 12 3z' />
            </svg>
            카카오 로그인
          </Button>
        </div>
        <p className='auth-switch'>
          아직 회원이 아니신가요? <Link to='/signup'>회원가입</Link>
        </p>
    </AuthLayout>
  )
}

export default Login