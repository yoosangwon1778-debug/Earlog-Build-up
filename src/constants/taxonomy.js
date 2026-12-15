// 기록의 분류 체계를 한 곳에 모은 파일 (reference/design/CHANGES_app.md 0번)
// 색은 CSS 변수 이름만 적어요. 실제 색 값은 src/styles/variables.css에 있어요.

export const REGIONS = [
  { id: 'K', label: '국내 K' },
  { id: 'J', label: '일본 J' },
  { id: 'GLOBAL', label: '해외 GLOBAL' },
]

export const GENRES = ['발라드', '댄스', '힙합', 'R&B', '인디', '록', 'OST', '기타']

// 순서 고정: 잔잔 → 설렘 → 신남 → 집중 → 울적
export const MOODS = [
  { id: 'CALM', label: '잔잔', a: 'var(--mood-calm-a)', b: 'var(--mood-calm-b)', soft: 'var(--mood-calm-soft)', ink: 'var(--mood-calm-ink)' },
  { id: 'FLUTTER', label: '설렘', a: 'var(--mood-flutter-a)', b: 'var(--mood-flutter-b)', soft: 'var(--mood-flutter-soft)', ink: 'var(--mood-flutter-ink)' },
  { id: 'EXCITED', label: '신남', a: 'var(--mood-excited-a)', b: 'var(--mood-excited-b)', soft: 'var(--mood-excited-soft)', ink: 'var(--mood-excited-ink)' },
  { id: 'FOCUS', label: '집중', a: 'var(--mood-focus-a)', b: 'var(--mood-focus-b)', soft: 'var(--mood-focus-soft)', ink: 'var(--mood-focus-ink)' },
  { id: 'GLOOMY', label: '울적', a: 'var(--mood-gloomy-a)', b: 'var(--mood-gloomy-b)', soft: 'var(--mood-gloomy-soft)', ink: 'var(--mood-gloomy-ink)' },
]

export const MAX_TAGS = 3

// 장르 타일 색 [밝은 쪽, 어두운 쪽] (디자인 가이드 4-3에서 확정한 색)
export const GENRE_COLORS = {
  '발라드': ['var(--genre-ballad-a)', 'var(--genre-ballad-b)'],
  '댄스': ['var(--genre-dance-a)', 'var(--genre-dance-b)'],
  '힙합': ['var(--genre-hiphop-a)', 'var(--genre-hiphop-b)'],
  'R&B': ['var(--genre-rnb-a)', 'var(--genre-rnb-b)'],
  '인디': ['var(--genre-indie-a)', 'var(--genre-indie-b)'],
  '록': ['var(--genre-rock-a)', 'var(--genre-rock-b)'],
  'OST': ['var(--genre-ost-a)', 'var(--genre-ost-b)'],
  '기타': ['var(--genre-etc-a)', 'var(--genre-etc-b)'],
}
