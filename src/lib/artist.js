// 같은 가수인데 이름이 여러 개로 들어오는 경우를 하나로 맞춰요
// 곡 검색(iTunes 미국 스토어)은 아이유 → 'IU'처럼 영어 이름을 줘서, 직접 적은 '아이유'와 다른 가수로 세어졌어요
// 왼쪽 = 들어올 수 있는 이름 (소문자로 적기), 오른쪽 = Earlog에서 쓸 이름
const ARTIST_ALIASES = {
  iu: '아이유',
  bts: '방탄소년단',
  'yerin baek': '백예린',
  younha: '윤하',
  'kenshi yonezu': '米津玄師',
  'official hige dandism': 'Official髭男dism',
}

// 이름 하나를 Earlog에서 쓰는 이름으로 (표에 없으면 받은 이름 그대로)
export const toArtistName = (name = '') => {
  const trimmed = name.trim()
  return ARTIST_ALIASES[trimmed.toLowerCase()] || trimmed
}

// 두 이름이 같은 가수인지
export const isSameArtist = (a, b) => toArtistName(a) === toArtistName(b)
