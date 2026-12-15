import React from 'react'
import { GENRE_COLORS } from '../../constants/taxonomy'
import './GenreTile.css'

const GenreTile = ({ genre, count, active, onSelect }) => {
  const [a, b] = GENRE_COLORS[genre]

  return (
    <button
      type='button'
      className={active ? 'genre-tile is-active' : 'genre-tile'}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
      aria-pressed={active}
      onClick={onSelect}
    >
      <svg className='genre-tile-rings' width='150' height='150' viewBox='0 0 150 150' aria-hidden='true'>
        <circle cx='75' cy='75' r='72' fill='none' stroke='var(--lp-line)' />
        <circle cx='75' cy='75' r='50' fill='none' stroke='var(--lp-line)' />
        <circle cx='75' cy='75' r='14' fill='var(--lp-dot)' />
      </svg>
      <span className='genre-tile-name'>{genre}</span>
      <span className='genre-tile-count'>{count}곡</span>
    </button>
  )
}

export default GenreTile