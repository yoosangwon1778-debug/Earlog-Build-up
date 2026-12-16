import React from 'react'
import { Link } from 'react-router-dom'
import { MOODS } from '../../constants/taxonomy'
import CoverArt from '../../components/CoverArt'
import './GenreSongCard.css'

const GenreSongCard = ({ record }) => {
  const moodInfo = MOODS.find((m) => m.id === record.mood) || MOODS[0]
  const day = record.date.slice(5).replace('-', '.')

  return (
    <Link
      to={`/record/${record.date}`}
      className='genre-song'
      aria-label={`${day}, ${record.song} - ${record.artist}, 기록 보기`}
    >
      <span className='genre-song-cover'>
        <CoverArt mood={record.mood} coverUrl={record.coverUrl} photoUrl={record.photoUrl} size='100%' radius={16}>
          <span className='genre-song-mood'>{moodInfo.label}</span>
        </CoverArt>
      </span>
      <span className='genre-song-text'>
        <span className='genre-song-title'>{record.song}</span>
        <span className='genre-song-artist'>{record.artist}</span>
        <span className='genre-song-date'>{day}</span>
      </span>
    </Link>
  )
}

export default GenreSongCard