// 22
import React from 'react'
import './AuthLayout.css'

const AuthLayout = ({ intro, compact = false, children }) => {
  return (
    <div className='auth'>
      <section className='auth-intro' aria-label='Earlog 소개'>
        <div className="auth-rings" aria-hidden='true'></div>
        {intro}
      </section>
      <main className='auth-main'>
        <div className={`auth-box${compact ? ' auth-box-compact' : ''}`}>
          {children}
        </div>
      </main>
    </div>
  )
}

export default AuthLayout