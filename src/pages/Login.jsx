import React, { useRef, useState } from 'react'
import AuthLayout from './auth/AuthLayout'
import AuthIntro from './auth/AuthIntro'
import LoginCovers from './auth/LoginCovers'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import AuthField from './auth/AuthField'
import AuthHead from './auth/AuthHead'
import { checkEmail } from './auth/authCheck'
import { useAuth } from '../contexts/AuthContext'
import { getDraftPath, markKakaoReturn } from '../lib/draft'

const Login = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(() => {
    if (searchParams.get('error') === 'kakao') return '카카오 로그인을 마치지 못했어요. 다시 시도해 주세요'
    return getDraftPath() ? '로그인이 풀렸어요. 다시 로그인하면 쓰던 글을 이어서 쓸 수 있어요' : ''
  })
  const sendingRef = useRef(false)

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (sendingRef.current) return
    setNotice('')
    const next = {}
    const emailError = checkEmail(email)
    if (emailError) next.email = emailError
    if (!pw) next.pw = '비밀번호를 적어 주세요'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    sendingRef.current = true
    try {
      await login({ email: email.trim(), password: pw })
      navigate(getDraftPath() || '/calendar')
    } catch (error) {
      setErrors(error.fields)
      if (Object.keys(error.fields).length === 0) setNotice(error.message)
    } finally {
      sendingRef.current = false
    }
  }

  const handleKakao = () => {
    if (sendingRef.current) return
    markKakaoReturn()
    window.location.href = '/api/auth/start/kakao'
  }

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
        <form className='auth-form' onSubmit={handleSubmit} noValidate>
          <AuthField
            id='email'
            label='이메일'
            type='email'
            placeholder='you@example.com'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <AuthField
            id='pw'
            label='비밀번호'
            type='password'
            placeholder='비밀번호를 입력하세요'
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            error={errors.pw}
          />
          {/* 칸에서 Enter를 눌러도 로그인되게 (보이지 않는 제출 버튼) */}
          <button type='submit' hidden />
        </form>
        <div className='auth-actions'>
          {notice && <p className='auth-error' role='alert'>{notice}</p>}
          <Button full onClick={handleSubmit}>로그인</Button>
          <div className='auth-divider' aria-hidden='true'>
            <span></span>또는<span></span>
          </div>
          <Button variant='kakao' onClick={handleKakao} full>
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
