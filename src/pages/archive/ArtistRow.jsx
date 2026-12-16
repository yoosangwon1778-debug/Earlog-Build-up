import React from 'react'
import CoverArt from '../../components/CoverArt'
import { MOODS } from '../../constants/taxonomy'
import './ArtistRow.css'

const ArtistRow = ({ rank, artist, active = false, onSelect }) => {
  const moodLabel = MOODS.find((m) => m.id === artist.mood)?.label
  const covers = artist.records.slice(0, 3)

  return (
    <button
      type='button'
      className={active ? 'artist-row is-active' : 'artist-row'}
      aria-pressed={active}
      onClick={onSelect}
    >
      <span className='artist-row-rank'>{rank}</span>

      <span className='artist-row-covers'>
        {covers.map((r, i) => (
          <span key={r.id} className='artist-row-cover' style={{ left: i * 22, zIndex: 3 - i }}>
            <CoverArt mood={r.mood} coverUrl={r.coverUrl} photoUrl={r.photoUrl} size={50} radius={8} lp={false} />
          </span>
        ))}
      </span>

      <span className='artist-row-text'>
        <span className='artist-row-name'>{artist.name}</span>
        <span className='artist-row-meta'>
          주로 {moodLabel} · {artist.genre} · 최근 {artist.latest.slice(5).replace('-', '.')}
        </span>
      </span>

      <span className='artist-row-moods'>
        {MOODS.map((m) => {
          const count = artist.records.filter((r) => r.mood === m.id).length
          if (count === 0) return null
          return <span key={m.id} style={{ flex: count, backgroundColor: m.a }} />
        })}
      </span>

      <span className='artist-row-count'>
        {artist.count}
        <span className='artist-row-unit'>곡</span>
      </span>
    </button>
  )
}

export default ArtistRow