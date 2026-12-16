// 25
import React from 'react'
import './AuthHead.css'

const AuthHead = ({ title, sub }) => {
  return (
    <div className='auth-head'>
      <h2 className='auth-head-title'>
        <span className='auth-highlight'>{title}</span>
      </h2>
      <p className='auth-head-sub'>{sub}</p>
    </div>
  )
}

export default AuthHead