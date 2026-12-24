import React from 'react'
import { useRecords } from '../contexts/RecordsContext'
import { useAuth } from '../contexts/AuthContext'
import ProfileHead from './profile/ProfileHead'
import { MOODS } from '../constants/taxonomy'
import { getStreaks, countBy } from '../lib/stats'
import { toArtistName } from '../lib/artist'
import StatCards from './profile/StatCards'
import TopArtists from './profile/TopArtists'
import MoodSpread from './profile/MoodSpread'
import TopGenres from './profile/TopGenres'
import './Profile.css'

const Profile = () => {
  const { records } = useRecords()
  const { user } = useAuth()
  const firstDate = records.map((r) => r.date).toSorted()[0]
  const since = firstDate
    ? `${firstDate.slice(0, 4)}년 ${Number(firstDate.slice(5, 7))}월부터`
    : ''

  const streaks = getStreaks(records)
  const moodCounts = countBy(records, 'mood')
  const topMood = MOODS.reduce(
    (top, m) => ((moodCounts[m.id] || 0) > (moodCounts[top.id] || 0) ? m : top),
    MOODS[0]
  )
  // 'IU'와 '아이유'처럼 이름만 다른 가수는 한 사람으로 세기
  const artistCounts = countBy(records.map((r) => ({ ...r, artist: toArtistName(r.artist) })), 'artist')
  const topArtists = Object.entries(artistCounts)
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      count,
      mood: records.find((r) => toArtistName(r.artist) === name).mood,
    }))

  const genreCounts = countBy(records, 'genre')
  const topGenres = Object.entries(genreCounts)
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  return (
    <div className='profile-page'>
      <ProfileHead nickname={user.nickname} email={user.email} since={since} />
      <StatCards
        total={records.length}
        since={since}
        streak={streaks.current}
        best={streaks.best}
        topMood={topMood}
        topMoodCount={moodCounts[topMood.id] || 0}
      />
      <div className='profile-panels'>
        <TopArtists artists={topArtists} />
        <MoodSpread counts={moodCounts} />
        <TopGenres genres={topGenres} />
      </div>
    </div>
  )
}

export default Profile
