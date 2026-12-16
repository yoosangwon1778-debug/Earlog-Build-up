// 외부 음악 API(iTunes Search + Deezer)를 모은 파일
// 나중에 서버(Spring Boot)로 바꿀 때는 이 파일의 주소만 고치면 돼요

// iTunes: 유명한 곡이 많고 미리듣기 주소가 오래 감. 다만 K-POP 곡명이 영어로 옴
const fromItunes = (item) => ({
  title: item.trackName,
  artist: item.artistName,
  album: item.collectionName,
  coverUrl: item.artworkUrl100.replace('100x100', '600x600'),
  previewUrl: item.previewUrl || '', // 30초 미리듣기 (m4a), 없는 곡도 있음
  deezerId: '',
  externalId: String(item.trackId),
  source: 'itunes',
})

// Deezer: 작은 가수 곡이 한국어 그대로 있는 경우가 있음
// 미리듣기 주소는 15분 뒤 막혀서 저장하지 않고, 곡 번호(deezerId)만 저장했다가 재생할 때 새로 받음
const fromDeezer = (item) => ({
  title: item.title,
  artist: item.artist.name,
  album: item.album.title,
  coverUrl: item.album.cover_xl,
  previewUrl: '',
  deezerId: String(item.id),
  externalId: String(item.id),
  source: 'deezer',
})

const searchItunes = async (term) => {
  const query = `term=${encodeURIComponent(term)}&country=us&media=music&entity=song&limit=8`
  const res = await fetch(`/itunes/search?${query}`)
  if (!res.ok) throw new Error(`iTunes 검색 실패 (${res.status})`)
  const data = await res.json()
  return data.results.map(fromItunes)
}

const searchDeezer = async (term) => {
  const res = await fetch(`/deezer/search?q=${encodeURIComponent(term)}&limit=8`)
  if (!res.ok) throw new Error(`Deezer 검색 실패 (${res.status})`)
  const data = await res.json()
  return (data.data || []).map(fromDeezer)
}

// 같은 곡인지: 제목 + 가수를 소문자 · 띄어쓰기 없이 비교
const sameKey = (track) => `${track.title}|${track.artist}`.toLowerCase().replace(/\s/g, '')

// 두 곳에 동시에 물어보고 iTunes 결과 → Deezer 결과 순서로 합침 (겹치는 곡은 하나만)
// 한쪽이 실패해도 다른 쪽 결과는 보여 주고, 둘 다 실패할 때만 오류
export const searchTracks = async (term) => {
  const [itunes, deezer] = await Promise.allSettled([searchItunes(term), searchDeezer(term)])
  if (itunes.status === 'rejected' && deezer.status === 'rejected') throw itunes.reason

  const list = [
    ...(itunes.status === 'fulfilled' ? itunes.value : []),
    ...(deezer.status === 'fulfilled' ? deezer.value : []),
  ]
  const seen = new Set()
  return list.filter((track) => {
    const key = sameKey(track)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// Deezer 곡 번호로 지금 쓸 수 있는 미리듣기 주소 받기 (15분 동안 유효)
export const getDeezerPreview = async (deezerId) => {
  const res = await fetch(`/deezer/track/${deezerId}`)
  if (!res.ok) throw new Error(`미리듣기 주소 실패 (${res.status})`)
  const data = await res.json()
  if (!data.preview) throw new Error('미리듣기가 없는 곡이에요')
  return data.preview
}
