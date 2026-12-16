// 23
import React from 'react'
import logo from '../../assets/logo.svg'
import './AuthIntro.css'

const AuthIntro = ({ greeting, title, desc, children }) => {
  return (
    <>
      <img className='auth-logo' src={logo} alt='Earlog' width='300' height='98' />
      <div className='auth-intro-text'>
        <span className='auth-greeting'>{greeting}</span>
        <h1 className='auth-title'>{title}</h1>
        <p className='auth-desc'>{desc}</p>
      </div>
      {children}
    </>
  )
}

export default AuthIntro