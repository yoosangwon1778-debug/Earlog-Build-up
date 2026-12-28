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
