import React from 'react'
import './DetailPhoto.css'

const DetailPhoto = ({ photoUrl, coverUrl, moodInfo }) => {
  const image = photoUrl || coverUrl
  const background = image
    ? `center / cover no-repeat url(${image})`
    : `linear-gradient(135deg, ${moodInfo.a}, ${moodInfo.b})`

  return (
    <div className='detail-photo' style={{ background }}>
      {!image && (
        <svg className='detail-photo-lp' width='420' height='420' viewBox='0 0 200 200' aria-hidden='true'>
          <circle cx='100' cy='100' r='96' fill='none' stroke='var(--lp-line)' strokeWidth='1.5' />
          <circle cx='100' cy='100' r='70' fill='none' stroke='var(--lp-line)' strokeWidth='1.5' />
          <circle cx='100' cy='100' r='44' fill='none' stroke='var(--lp-line)' strokeWidth='1.5' />
          <circle cx='100' cy='100' r='14' fill='var(--lp-dot)' />
        </svg>
      )}
      <span className='detail-photo-label'>{moodInfo.label}</span>
    </div>
  )
}

export default DetailPhoto