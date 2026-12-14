import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import AuthLayout from './auth/AuthLayout'
import AuthIntro from './auth/AuthIntro'
import AuthHead from './auth/AuthHead'
import AuthField from './auth/AuthField'
import SignupSteps from './auth/SignupSteps'

const Signup = () => {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const mismatch = pw2 !== '' && pw !== pw2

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
      <form className='auth-form'>
        <AuthField id='email' label='이메일' type='email' placeholder='you@example.com' />
        <AuthField
          id='pw'
          label='비밀번호'
          type='password'
          placeholder='8자 이상 입력'
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        <AuthField
          id='pw2'
          label='비밀번호 확인'
          type='password'
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
          error={mismatch ? '비밀번호가 일치하지 않아요' : ''}
        />
        <AuthField id='nick' label='닉네임' placeholder='화면에 보일 이름' />
      </form>
      <div className='auth-actions'>
        <Button to='/calendar' full>가입하기</Button>
      </div>
      <p className='auth-switch'>
        이미 계정이 있나요? <Link to='/login'>로그인</Link>
      </p>
    </AuthLayout>
  )
}

export default Signup