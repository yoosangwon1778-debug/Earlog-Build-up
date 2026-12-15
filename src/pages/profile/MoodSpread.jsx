import React from 'react'
import { MOODS } from '../../constants/taxonomy'
import './MoodSpread.css'

const MoodSpread = ({ counts }) => {
  const max = Math.max(...MOODS.map((m) => counts[m.id] || 0), 1)

  return (
    <section className='profile-card'>
      <h2 className='profile-card-title'>분위기 분포</h2>
      <ul className='mood-spread'>
        {MOODS.map((m) => {
          const count = counts[m.id] || 0
          return (
            <li key={m.id} className='mood-spread-row'>
              <span className='mood-spread-label'>{m.label}</span>
              <span className='mood-spread-track'>
                <span
                  className='mood-spread-fill'
                  style={{ width: `${(count / max) * 100}%`, backgroundColor: m.a }}
                />
              </span>
              <span className='mood-spread-count'>{count}곡</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default MoodSpread