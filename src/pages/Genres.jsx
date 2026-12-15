import React, { useState } from 'react'
import { useRecords } from '../contexts/RecordsContext'
import { REGIONS, GENRES } from '../constants/taxonomy'
import { countBy } from '../lib/stats'
import GenreTile from './archive/GenreTile'
import ArchiveTitle from './archive/ArchiveTitle'
import { Link } from 'react-router-dom'
import GenreSongCard from './archive/GenreSongCard'
import './Genres.css'

const REGION_FILTERS = [{ id: 'ALL', label: '전체' }, ...REGIONS]

const Genres = () => {
  const { records } = useRecords()
  const [region, setRegion] = useState('ALL')
  const [genre, setGenre] = useState('발라드')

  const regionRecords =
    region === 'ALL' ? records : records.filter((r) => r.region === region)
  const genreCounts = countBy(regionRecords, 'genre')

  const genreRecords = regionRecords
    .filter((r) => r.genre === genre)
    .toSorted((a, b) => b.date.localeCompare(a.date))

  const regionLabel = REGIONS.find((r) => r.id === region)?.label
  const listTitle = regionLabel ? `${regionLabel} · ${genre}` : genre

  const topArtists = Object.entries(countBy(genreRecords, 'artist'))
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name)

  return (
    <div className='genres-page'>
      <ArchiveTitle
        title='장르별로 모아 보기'
        sub='장르를 고르면 그 장르로 기록한 노래가 아래에 모여요. 지역으로 한 번 더 걸러 볼 수 있어요'
      />

      <div className='genres-regions' role='group' aria-label='지역'>
        {REGION_FILTERS.map((r) => (
          <button
            key={r.id}
            type='button'
            className={region === r.id ? 'genres-region is-active' : 'genres-region'}
            aria-pressed={region === r.id}
            onClick={() => setRegion(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <section className='genres-tiles' aria-label='장르'>
        {GENRES.map((g) => (
          <GenreTile
            key={g}
            genre={g}
            count={genreCounts[g] || 0}
            active={genre === g}
            onSelect={() => setGenre(g)}
          />
        ))}
      </section>

      <section className='genres-list' aria-label={`${listTitle} 기록`}>
        <div className='genres-list-head'>
          <div className='genres-list-title'>
            <h2 className='genres-list-heading'>{listTitle}</h2>
            <span className='genres-list-count'>{genreRecords.length}곡</span>
          </div>

          {topArtists.length > 0 && (
            <div className='genres-artists'>
              <span className='genres-artists-label'>많이 기록한 가수</span>
              {topArtists.map((name) => (
                <Link key={name} to='/artists' state={{ artist: name }} className='genres-artist-chip'>
                  {name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {genreRecords.length > 0 ? (
          <div className='genres-songs'>
            {genreRecords.map((r) => (
              <GenreSongCard key={r.id} record={r} />
            ))}
          </div>
        ) : (
          <p className='genres-empty'>이 장르로 기록한 노래가 아직 없어요</p>
        )}
      </section>
    </div>
  )
}

export default Genres