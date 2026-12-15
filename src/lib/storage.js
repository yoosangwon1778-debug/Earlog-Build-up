// 기록 저장 · 불러오기를 모은 파일
// 나중에 서버로 바꿀 때는 이 파일만 고치면 돼요

const KEY = 'earlog-records'

export const loadRecords = () => {
  try {
    const saved = localStorage.getItem(KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : null
  } catch (error) {
    return null
  }
}

export const saveRecords = (records) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(records))
    return true
  } catch (error) {
    return false
  }
}