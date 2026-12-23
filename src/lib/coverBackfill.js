import { searchTracks } from './music'
import { toArtistName } from './artist'

// 앨범 커버가 없는 옛 기록(곡 검색이 생기기 전에 만든 샘플 기록 등)에 커버를 찾아 채워요

// 찾아볼 기록: 커버가 없고, 아직 한 번도 찾아보지 않은 기록
// (쓰기 화면에서 저장한 기록은 coverChecked가 true라서 건드리지 않음 → '커버 빼기'로 뺀 커버가 다시 생기지 않음)
export const needsCover = (record) => !record.coverUrl && !record.coverChecked && record.song && record.artist

// "곡명 가수"로 검색해서 가수가 같은 첫 곡의 커버 · 미리듣기를 돌려줌 (못 찾으면 null)
// Deezer 곡이면 미리듣기 주소는 비어 있고 곡 번호(deezerId)가 있음 → 재생할 때 주소를 새로 받음
// 검색이 실패(인터넷 끊김 등)하면 오류를 그대로 던져서, 부르는 쪽이 다음에 다시 시도하게 함
export const findCover = async (record) => {
  const tracks = await searchTracks(`${record.song} ${record.artist}`)
  const match = tracks.find((t) => toArtistName(t.artist) === toArtistName(record.artist))
  if (!match) return null
  return { coverUrl: match.coverUrl, previewUrl: match.previewUrl, deezerId: match.deezerId }
}
