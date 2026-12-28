import { searchYoutube } from './api'

// 유튜브 링크 처리를 모은 파일

const ID_PATTERN = /^[\w-]{11}$/ // 유튜브 영상 ID는 영문 · 숫자 · _ · - 11글자

// 링크에서 영상 ID만 꺼내기. 못 꺼내면 null
// 지원: youtube.com/watch?v=ID · youtu.be/ID · youtube.com/shorts/ID · youtube.com/embed/ID · music.youtube.com/watch?v=ID
export const getYoutubeId = (url) => {
  const text = (url || '').trim()
  if (!text) return null

  let parsed
  try {
    parsed = new URL(/^https?:\/\//.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }

  const host = parsed.hostname.replace(/^(www|m|music)\./, '')
  const parts = parsed.pathname.split('/').filter(Boolean)
  let id = null

  if (host === 'youtu.be') {
    id = parts[0]
  } else if (host === 'youtube.com') {
    if (parts[0] === 'watch') id = parsed.searchParams.get('v')
    if (parts[0] === 'shorts' || parts[0] === 'embed') id = parts[1]
  }

  return id && ID_PATTERN.test(id) ? id : null
}

// 영상 ID → 주소 · 작은 그림 (API 없이 만들 수 있음)
export const toWatchUrl = (id) => `https://youtu.be/${id}`
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`

export const searchVideos = (term) => searchYoutube(term)

// ---- 플레이어 블록: 유튜브 IFrame Player API 불러오기 ----

// 우리 버튼(재생 · 멈춤 · 막대)이 유튜브 플레이어에게 명령을 보내려면 이 스크립트가 필요해요
// 여러 번 불러도 스크립트는 한 번만 붙도록 Promise를 밖에 기억해 둠 (useKakaoLoader와 같은 방법)
let apiPromise = null

export const loadYoutubeApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      // 스크립트가 다 받아지면 유튜브가 이 이름의 함수를 불러 줌
      window.onYouTubeIframeAPIReady = () => resolve(window.YT)
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => {
        apiPromise = null // 실패하면 다음에 다시 시도할 수 있게
        reject(new Error('유튜브 플레이어를 불러오지 못했어요'))
      }
      document.head.appendChild(script)
    })
  }
  return apiPromise
}
