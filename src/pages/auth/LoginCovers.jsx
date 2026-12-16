// 24
import React from 'react'
import './LoginCovers.css'

const LoginCovers = () => {
  return (
    <>
      <div className='login-covers' aria-hidden='true'>
        <span className='login-cover'>
          <span className='login-tape tape-purple'></span>
        </span>
        <span className='login-cover'></span>
        <span className='login-cover'>
          <span className='login-tape tape-yellow'></span>
        </span>
        <span className='login-cover'></span>
        <span className='login-sticker'>잔잔</span>
      </div>
      <span className='login-caption' aria-hidden='true'>↖ 이번 주에 남긴 노래들</span>
    </>
  )
}

export default LoginCovers