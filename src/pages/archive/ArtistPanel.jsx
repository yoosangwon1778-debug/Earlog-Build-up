import React from 'react'
import { Link } from 'react-router-dom'
import CoverArt from '../../components/CoverArt'
import { MOODS } from '../../constants/taxonomy'
import './ArtistPanel.css'

const ArtistPanel = ({ artist }) => {
  const moodInfo = MOODS.find((m) => m.id === artist.mood) || MOODS[0]

  return (
    <aside className='artist-panel' aria-label='선택한 가수의 기록'>
      <span
        className='artist-panel-glow'
        style={{ background: `radial-gradient(circle, ${moodInfo.soft}, transparent 70%)` }}
      />

      <div className='artist-panel-head'>
        <span
          className='artist-panel-avatar'
          style={{ background: `linear-gradient(135deg, ${moodInfo.a}, ${moodInfo.b})` }}
        >
          {artist.name[0]}
        </span>
        <div className='artist-panel-who'>
          <h2 className='artist-panel-name'>{artist.name}</h2>
          <p className='artist-panel-meta'>
            {artist.count}곡 · 주로 {moodInfo.label} · {artist.genre}
          </p>
        </div>
      </div>

      <div className='artist-panel-list'>
        <p className='artist-panel-label'>기록한 날</p>
        {artist.records.map((r) => {
          const mood = MOODS.find((m) => m.id === r.mood)
          return (
            <Link key={r.id} to={`/record/${r.date}`} className='artist-panel-item'>
              <CoverArt mood={r.mood} coverUrl={r.coverUrl} photoUrl={r.photoUrl} size={48} radius={10} lp={false} />
              <span className='artist-panel-text'>
                <span className='artist-panel-song'>{r.song}</span>
                <span className='artist-panel-sub'>
                  {mood?.label} · {r.region} · {r.genre}
                </span>
              </span>
              <span className='artist-panel-date'>{r.date.slice(5).replace('-', '.')}</span>
            </Link>
          )
        })}
      </div>
    </aside>
  )
}

export default ArtistPanel