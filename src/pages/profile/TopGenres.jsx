import React from 'react'
import './TopGenres.css'

const TopGenres = ({ genres }) => {
  return (
    <div>
      <section className='profile-card'>
        <h2 className='profile-card-title'>많이 들은 장르</h2>
        {genres.length === 0 ? (
          <p className='profile-card-empty'>기록을 남기면 많이 들은 장르가 여기 나와요</p>
        ) : (
          <ul className='top-genres'>
            {genres.map((g, i) => (
              <li key={g.name} className={i === 0 ? 'top-genre is-first' : 'top-genre'}>
                {g.name} <span className='top-genre-count'>{g.count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default TopGenres