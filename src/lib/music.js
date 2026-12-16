// 외부 음악 API(iTunes Search)를 모은 파일
// 나중에 서버(Spring Boot)로 바꿀 때는 이 파일의 주소만 고치면 돼요

const toTrack = (item) => ({
  title: item.trackName,
  artist: item.artistName,
  album: item.collectionName,
  coverUrl: item.artworkUrl100.replace('100x100', '600x600'),
  previewUrl: item.previewUrl || '', // 30초 미리듣기 (m4a), 없는 곡도 있음
  externalId: String(item.trackId),
  source: 'itunes',
})

export const searchTracks = async (term) => {
  const query = `term=${encodeURIComponent(term)}&country=us&media=music&entity=song&limit=8`
  const res = await fetch(`/itunes/search?${query}`)
  if (!res.ok) throw new Error(`검색 실패 (${res.status})`)
  const data = await res.json()
  return data.results.map(toTrack)
}
