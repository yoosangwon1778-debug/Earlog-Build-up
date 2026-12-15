const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']
const DAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

export const toDateKey = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const formatKoreanDate = (date) => {
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${DAY_NAMES[date.getDay()]}`
}

export const toMonthKey = (year, month) => {
  return `${year}-${String(month).padStart(2, '0')}`
}

export const getMonthCells = (year, month) => {
  const startBlank = new Date(year, month - 1, 1).getDay()
  const lastDay = new Date(year, month, 0).getDate()
  const total = Math.ceil((startBlank + lastDay) / 7) * 7

  const cells = []
  for (let i = 0; i < total; i++) {
    const date = new Date(year, month - 1, 1 - startBlank + i)
    cells.push({
      date: date,
      key: toDateKey(date),
      inMonth: date.getMonth() === month - 1,
    })
  }
  return cells
}

export const fromDateKey = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const formatHeadDate = (date) => {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}. ${m}. ${d} ${DAY_EN[date.getDay()]}`
}

export const getWeekStart = (date) => {
  const start = new Date(date)
  start.setDate(date.getDate() - date.getDay())
  return start
}

export const formatWeekRange = (start) => {
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const md = (d) => `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`
  return `${md(start)} – ${md(end)}`
}

export const toStamp = (date) => {
  const h = String(date.getHours()).padStart(2, '0')
  const m = String(date.getMinutes()).padStart(2, '0')
  const s = String(date.getSeconds()).padStart(2, '0')
  return `${toDateKey(date)}T${h}:${m}:${s}`
}