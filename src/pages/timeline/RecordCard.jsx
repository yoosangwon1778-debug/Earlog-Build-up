import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import CoverArt from '../../components/CoverArt'
import Chip from '../../components/Chip'
import { fromDateKey } from '../../lib/date'
import './RecordCard.css'

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

const RecordCard = ({ record }) => {
  const date = fromDateKey(record.date)

  return (
    <Link to={`/record/${record.date}`} className='record-card'>
      <div className='record-card-day'>
        <span className='record-card-num'>{date.getDate()}</span>
        <span className='record-card-week'>{DAYS[date.getDay()]}</span>
      </div>

      <div className='record-card-cover'>
        <CoverArt mood={record.mood} coverUrl={record.coverUrl} photoUrl={record.photoUrl} size={150} radius={14} />
      </div>

      <div className='record-card-body'>
        <div className='record-card-chips'>
          <Chip variant='mood-soft' mood={record.mood} />
          <Chip>{record.region} · {record.genre}</Chip>
          {record.dayCount > 1 && <span className='record-card-more'>+{record.dayCount - 1}곡</span>}
        </div>
        <p className='record-card-song'>{record.song}</p>
        <p className='record-card-artist'>{record.artist}</p>
        {record.story && <p className='record-card-story'>{record.story}</p>}
        {record.tags.length > 0 && (
          <div className='record-card-tags'>
            {record.tags.map((t) => (
              <Chip key={t} variant='tag'>{t}</Chip>
            ))}
          </div>
        )}
      </div>

      <ChevronRight size={22} className='record-card-arrow' aria-hidden='true' />
    </Link>
  )
}

export default RecordCard