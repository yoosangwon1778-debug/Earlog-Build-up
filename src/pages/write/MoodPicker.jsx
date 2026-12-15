import React from 'react'
import { MOODS } from '../../constants/taxonomy'
import './MoodPicker.css'

const MoodPicker = ({ value, onChange }) => {
  return (
    <div className='mood-picker'>
      {MOODS.map((m) => (
        <button
          key={m.id}
          type='button'
          className={`mood-btn${value === m.id ? ' is-selected' : ''}`}
          style={{ '--mood': m.a }}
          aria-pressed={value === m.id}
          onClick={() => onChange(m.id)}
        >
          <span className='mood-btn-dot' />
          {m.label}
        </button>
      ))}
    </div>
  )
}

export default MoodPicker