import React from 'react'
import AuthLayout from './auth/AuthLayout'
import AuthIntro from './auth/AuthIntro'
import LoginCovers from './auth/LoginCovers'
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
      <p>오른쪽</p>
    </AuthLayout>
  )
}

export default Login