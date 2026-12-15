import React from 'react'
import './ArchiveTitle.css'

const ArchiveTitle = ({ title, sub }) => {
  return (
    <div className='archive-title'>
      <p className='archive-eyebrow'>보관함</p>
      <h1 className='archive-heading'>{title}</h1>
      <p className='archive-sub'>{sub}</p>
    </div>
  )
}

export default ArchiveTitle