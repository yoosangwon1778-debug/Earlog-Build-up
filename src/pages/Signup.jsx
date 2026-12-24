import React, { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import AuthLayout from './auth/AuthLayout'
import AuthIntro from './auth/AuthIntro'
import AuthHead from './auth/AuthHead'
import AuthField from './auth/AuthField'
import SignupSteps from './auth/SignupSteps'
import { checkEmail } from './auth/authCheck'
import { useAuth } from '../contexts/AuthContext'

const Signup = () => {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [nick, setNick] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const sendingRef = useRef(false)
  const mismatch = pw2 !== '' && pw !== pw2

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (sendingRef.current) return
    setNotice('')
    const next = {}
    const emailError = checkEmail(email)
    if (emailError) next.email = emailError
    if (pw.length < 8) next.pw = '비밀번호는 8자 이상으로 적어 주세요'
    if (!pw2) next.pw2 = '비밀번호를 한 번 더 적어 주세요'
    if (!nick.trim()) next.nick = '닉네임을 적어 주세요'
    setErrors(next)
    if (Object.keys(next).length > 0 || mismatch) return

    sendingRef.current = true
    try {
      await signup({ email: email.trim(), password: pw, nickname: nick.trim() })
      navigate('/calendar')
    } catch (error) {
      setErrors(error.fields)
      if (Object.keys(error.fields).length === 0) setNotice(error.message)
    } finally {
      sendingRef.current = false
    }
  }

  return (
    <AuthLayout
      compact
      intro={
        <AuthIntro
          greeting='반가워요!'
          title={<>첫 번째 한 곡을<br />남겨 볼까요?</>}
          desc='가입은 1분이면 끝나요. 내 기록은 로그인한 나만 볼 수 있어요.'
        >
          <SignupSteps />
        </AuthIntro>
      }
    >
      <AuthHead title='회원가입' sub='내 하루의 노래를 저장하려면 계정이 필요해요' />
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
          placeholder='8자 이상 입력'
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          error={errors.pw}
        />
        <AuthField
          id='pw2'
          label='비밀번호 확인'
          type='password'
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
          error={mismatch ? '비밀번호가 일치하지 않아요' : errors.pw2}
        />
        <AuthField
          id='nick'
          label='닉네임'
          placeholder='화면에 보일 이름'
          value={nick}
          onChange={(e) => setNick(e.target.value)}
          error={errors.nick}
        />
        {/* 칸에서 Enter를 눌러도 가입되게 (보이지 않는 제출 버튼) */}
        <button type='submit' hidden />
      </form>
      <div className='auth-actions'>
        {notice && <p className='auth-error' role='alert'>{notice}</p>}
        <Button full onClick={handleSubmit}>가입하기</Button>
      </div>
      <p className='auth-switch'>
        이미 계정이 있나요? <Link to='/login'>로그인</Link>
      </p>
    </AuthLayout>
  )
}

export default Signup
