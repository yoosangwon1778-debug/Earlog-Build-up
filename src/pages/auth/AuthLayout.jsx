import React from 'react'
import './AuthLayout.css'

const AuthLayout = ({ intro, children }) => {
  return (
    <div className='auth'>
      <section className='auth-intro' aria-label='Earlog 소개'>
        {intro}
      </section>
      <main className='auth-main'>
        <div className='auth-box'>
          {children}
        </div>
      </main>
    </div>
  )
}

export default AuthLayout