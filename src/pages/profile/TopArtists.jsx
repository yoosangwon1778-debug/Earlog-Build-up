import React from 'react'
import CoverArt from '../../components/CoverArt'
import './TopArtists.css'

const TopArtists = ({ artists }) => {
  return (
    <section className='profile-card'>
      <h2 className='profile-card-title'>많이 기록한 아티스트</h2>
      {artists.length === 0 ? (
        <p className='profile-card-empty'>기록을 남기면 많이 들은 가수가 여기 나와요</p>
      ) : (
        <ol className='top-artists'>
          {artists.map((a, i) => (
            <li key={a.name} className='top-artist'>
              <span className='top-artist-rank'>{i + 1}</span>
              <CoverArt mood={a.mood} size={40} radius={8} lp={false} />
              <span className='top-artist-name'>{a.name}</span>
              <span className='top-artist-count'>{a.count}곡</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export default TopArtists