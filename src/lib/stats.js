import { toDateKey, fromDateKey } from './date'
import { toArtistName } from './artist'

// 'YYYY-MM-DD' 글자를 amount일만큼 옮긴 글자 (1 = 다음 날, -1 = 전날)
const shiftDay = (key, amount) => {
  const date = fromDateKey(key)
  date.setDate(date.getDate() + amount)
  return toDateKey(date)
}

// 연속 기록: 지금 이어지는 날 수(current)와 가장 길었던 날 수(best)
export const getStreaks = (records, today = new Date()) => {
  const days = new Set(records.map((r) => r.date))
  const sorted = [...days].toSorted()

  let best = 0
  let run = 0
  let prev = ''
  sorted.forEach((key) => {
    run = prev && shiftDay(prev, 1) === key ? run + 1 : 1
    if (run > best) best = run
    prev = key
  })

  let cursor = toDateKey(today)
  if (!days.has(cursor)) cursor = shiftDay(cursor, -1)
  let current = 0
  while (days.has(cursor)) {
    current++
    cursor = shiftDay(cursor, -1)
  }

  return { current, best }
}

// 기록을 한 칸(key) 기준으로 세기 → { CALM: 4, FLUTTER: 2, ... }
export const countBy = (records, key) => {
  const counts = {}
  records.forEach((r) => {
    counts[r[key]] = (counts[r[key]] || 0) + 1
  })
  return counts
}

// { 잔잔: 3, 설렘: 1 } 처럼 센 것에서 가장 많은 이름 (같으면 먼저 나온 것)
const topOf = (counts) =>
  Object.entries(counts).reduce((top, cur) => (cur[1] > top[1] ? cur : top))[0]

// 기록을 가수별로 묶기 → [{ name, records, count, mood, genre, latest }]
export const groupByArtist = (records) => {
  const groups = {}
  records.forEach((r) => {
    const name = toArtistName(r.artist)
    if (!groups[name]) groups[name] = []
    groups[name].push(r)
  })

  return Object.entries(groups).map(([name, list]) => {
    const sorted = list.toSorted((a, b) => b.date.localeCompare(a.date))
    return {
      name,
      records: sorted,
      count: sorted.length,
      mood: topOf(countBy(sorted, 'mood')),
      genre: topOf(countBy(sorted, 'genre')),
      latest: sorted[0].date,
    }
  })
}