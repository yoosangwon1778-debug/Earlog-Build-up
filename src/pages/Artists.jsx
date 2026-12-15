import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { useRecords } from '../contexts/RecordsContext'
import { groupByArtist } from '../lib/stats'
import ArtistRow from './archive/ArtistRow'
import ArtistPanel from './archive/ArtistPanel'
import ArchiveTitle from './archive/ArchiveTitle'
import { useLocation } from 'react-router-dom'
import './Artists.css'

const SORTS = [
  { id: 'count', label: '많이 기록한 순' },
  { id: 'name', label: '이름순' },
]

const Artists = () => {
  const { records } = useRecords()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('count')
  const location = useLocation()
  const [selectedName, setSelectedName] = useState(location.state?.artist || '')

  const artists = groupByArtist(records)
  const keyword = query.trim().toLowerCase()
  const shownArtists = artists
    .filter((a) => a.name.toLowerCase().includes(keyword))
    .toSorted((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name, 'ko')
        : b.count - a.count || b.latest.localeCompare(a.latest)
    )

  const selected = shownArtists.find((a) => a.name === selectedName) || shownArtists[0]

  return (
    <div className='artists-page'>
      <div className='artists-head'>
        <ArchiveTitle title='가수별로 모아 보기' sub={`${artists.length}명의 가수 · ${records.length}곡 기록`} />

        <div className='artists-tools'>
          <div className='artists-search'>
            <Search className='artists-search-icon' size={18} />
            <input
              type='search'
              className='artists-search-input'
              placeholder='가수 이름 검색'
              aria-label='가수 검색'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className='artists-sort' role='group' aria-label='정렬'>
            {SORTS.map((s) => (
              <button
                key={s.id}
                type='button'
                className={sort === s.id ? 'artists-sort-btn is-active' : 'artists-sort-btn'}
                aria-pressed={sort === s.id}
                onClick={() => setSort(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className='artists-body'>
        <section className='artists-list' aria-label='가수 목록'>
          <div className='artists-list-head' aria-hidden='true'>
            <span className='col-rank'>#</span>
            <span className='col-covers'>최근 커버</span>
            <span className='col-name'>가수</span>
            <span className='col-moods'>분위기</span>
            <span className='col-count'>곡 수</span>
          </div>

          {shownArtists.map((a, i) => (
            <ArtistRow
              key={a.name}
              rank={i + 1}
              artist={a}
              active={selected?.name === a.name}
              onSelect={() => setSelectedName(a.name)}
            />
          ))}
          {shownArtists.length === 0 && (
            <p className='artists-empty'>
              {query.trim() ? `"${query.trim()}"와 맞는 가수가 없어요` : '아직 기록한 가수가 없어요'}
            </p>
          )}
        </section>
        {selected && <ArtistPanel artist={selected} />}
      </div>
    </div>
  )
}

export default Artists