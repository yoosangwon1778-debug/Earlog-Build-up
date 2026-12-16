import React from 'react'
import { Link } from 'react-router-dom'
import CoverArt from '../../components/CoverArt'
import './MonthPlaylist.css'

const MonthPlaylist = ({ month, monthRecords }) => {
  return (
    <section className='playlist' aria-label={`${month}월의 플레이리스트`}>
      <div className='playlist-head'>
        <h2 className='playlist-title'>{month}월의 플레이리스트</h2>
        <p className='playlist-count'>{monthRecords.length}곡 · 이번 달 남긴 노래를 모아 봤어요</p>
      </div>

      {monthRecords.length === 0 ? (
        <p className='playlist-empty'>아직 이번 달에 남긴 노래가 없어요</p>
      ) : (
        <div className='playlist-row'>
          {monthRecords.map((r) => (
            <Link
              key={r.id}
              to={`/record/${r.date}`}
              className='playlist-item'
              aria-label={`${Number(r.date.slice(8))}일, ${r.song} - ${r.artist}`}
            >
              <CoverArt mood={r.mood} coverUrl={r.coverUrl} photoUrl={r.photoUrl} size={76} radius={12} lp={false}>
                <span className='playlist-day'>{Number(r.date.slice(8))}</span>
              </CoverArt>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default MonthPlaylist