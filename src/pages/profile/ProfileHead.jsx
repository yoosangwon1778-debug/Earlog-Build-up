import React from 'react'
import Button from '../../components/Button'
import './ProfileHead.css'

const ProfileHead = ({ nickname, email, since }) => {
  return (
    <section className='profile-head' aria-label='내 프로필'>
      <svg className='profile-head-rings' width='360' height='360' viewBox='0 0 200 200' aria-hidden='true'>
        <circle cx='100' cy='100' r='96' />
        <circle cx='100' cy='100' r='70' />
        <circle cx='100' cy='100' r='44' />
      </svg>

      <div className='profile-head-who'>
        <span className='profile-head-avatar' aria-hidden='true'>{[...nickname][0]}</span>
        <div className='profile-head-text'>
          <h1 className='profile-head-name'>{nickname}</h1>
          <p className='profile-head-meta'>
            {email || '카카오 계정으로 로그인'}
            {since && ` · ${since} 기록 중`}
          </p>
        </div>
      </div>

      <Button variant='secondary'>프로필 수정</Button>
    </section>
  )
}

export default ProfileHead