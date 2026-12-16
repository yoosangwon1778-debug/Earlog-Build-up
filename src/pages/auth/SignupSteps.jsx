// 29
import React from 'react'
import './SignupSteps.css'

const STEPS = ['계정 만들기', '오늘의 노래 기록하기', '달력과 보관함에서 모아 보기']

const SignupSteps = () => {
  return (
    <ol className='signup-steps'>
      {STEPS.map((label, i) => (
        <li key={label} className={i === 0 ? 'signup-step is-now' : 'signup-step'}>
          <span className='signup-num'>{i + 1}</span>
          {label}
          {i === 0 && <span className='signup-here' aria-hidden='true'>← 지금 여기!</span>}
        </li>
      ))}
    </ol>
  )
}

export default SignupSteps