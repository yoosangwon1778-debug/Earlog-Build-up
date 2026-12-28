import { toStamp } from './date'

// 하루에 기록이 여러 개일 수 있어요. 기록끼리 구분은 date가 아니라 id로 해요.

// 정렬: 날짜 → 같은 날이면 먼저 등록한 순서(createdAt) → 그래도 같으면 id
export const byDateThenCreated = (a, b) =>
  a.date.localeCompare(b.date) ||
  (a.createdAt || '').localeCompare(b.createdAt || '') ||
  String(a.id).localeCompare(String(b.id), undefined, { numeric: true })

// 그날 기록 전부 (먼저 등록한 곡이 맨 앞)
export const recordsOn = (records, date) =>
  records.filter((r) => r.date === date).toSorted(byDateThenCreated)

// 날짜마다 처음 등록한 곡 하나씩 + 그날 곡 수(dayCount) → 달력 · 타임라인 카드에 씀
export const firstPerDay = (records) => {
  const firsts = {}
  const counts = {}
  records.toSorted(byDateThenCreated).forEach((r) => {
    counts[r.date] = (counts[r.date] || 0) + 1
    if (!firsts[r.date]) firsts[r.date] = r
  })
  return Object.values(firsts).map((r) => ({ ...r, dayCount: counts[r.date] }))
}

// 새 기록 id: 같은 날짜에 여러 개라 시간까지 붙임 (예: r-2026-12-23-m4x1k2)
export const newRecordId = (date) => `r-${date}-${Date.now().toString(36)}`

// 'YYYY-MM-DDTHH:MM:SS'에 초를 더한 글자
const addSeconds = (stamp, seconds) => {
  const d = new Date(stamp)
  if (Number.isNaN(d.getTime())) return stamp
  d.setSeconds(d.getSeconds() + seconds)
  return toStamp(d)
}

// 저장돼 있던 옛 모양을 지금 모양으로 바꿔요 (앱을 열 때 한 번)
// 1) 예전 "그날 들은 다른 곡"(extraSongs)은 같은 날짜의 따로 된 기록으로 꺼냄
//    분위기 · 장르 · 지역은 첫 곡 것을 따라가고, 사진 · 이야기 · 태그는 비어 있음
// 2) id가 겹치면 뒤에 번호를 붙여 서로 다르게
export const migrateRecords = (list) => {
  const out = []
  list.forEach((r) => {
    const { extraSongs, ...rest } = r
    out.push(rest)
    ;(extraSongs || []).forEach((s, i) => {
      out.push({
        id: `${r.id}-x${i + 1}`,
        date: r.date,
        song: s.song,
        artist: s.artist,
        coverUrl: s.coverUrl || '',
        previewUrl: s.previewUrl || '',
        photoUrl: '',
        musicUrl: '',
        region: r.region,
        genre: r.genre,
        mood: r.mood,
        story: '',
        tags: [],
        // 첫 곡보다 뒤에 등록한 것으로 (달력에는 첫 곡이 그대로 보이게)
        createdAt: addSeconds(r.createdAt, i + 1),
        updatedAt: addSeconds(r.createdAt, i + 1),
      })
    })
  })

  const seen = new Set()
  return out.map((r, i) => {
    let id = r.id || `r-${r.date}`
    if (seen.has(id)) id = `${id}-${i}`
    seen.add(id)
    return id === r.id ? r : { ...r, id }
  })
}
