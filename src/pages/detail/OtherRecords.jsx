import React from 'react'
import { Link } from 'react-router-dom'
import { MOODS } from '../../constants/taxonomy'
import CoverArt from '../../components/CoverArt'
import './OtherRecords.css'

const OtherRecords = ({ artist, records }) => {
  return (
    <section className='other-records' aria-label='같은 가수의 다른 기록'>
      <h2 className='other-records-title'>{artist}의 다른 기록</h2>
      <div className='other-records-list'>
        {records.map((r) => {
          const moodLabel = (MOODS.find((m) => m.id === r.mood) || MOODS[0]).label
          return (
            <Link key={r.id} to={`/record/${r.date}`} className='other-record'>
              <CoverArt mood={r.mood} coverUrl={r.coverUrl} photoUrl={r.photoUrl} size={56} radius={10} lp={false} />
              <span className='other-record-text'>
                <span className='other-record-song'>{r.song}</span>
                <span className='other-record-sub'>
                  {r.date.slice(5).replace('-', '.')} · {moodLabel}
                </span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default OtherRecords