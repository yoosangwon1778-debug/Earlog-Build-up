const KEY = 'earlog-draft'
const KAKAO_RETURN_KEY = 'earlog-kakao-return'

const readDraft = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY))
  } catch {
    return null
  }
}

export const saveDraft = (draft) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    return
  }
}

export const clearDraft = () => {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    return
  }
}

export const findDraft = (userId, path) => {
  const draft = readDraft()
  return draft?.userId === userId && draft.path === path ? draft : null
}

export const clearOthersDraft = (userId) => {
  const draft = readDraft()
  if (draft && draft.userId !== userId) clearDraft()
}

export const getDraftPath = () => readDraft()?.path ?? ''

export const markKakaoReturn = () => {
  if (!getDraftPath()) return
  try {
    sessionStorage.setItem(KAKAO_RETURN_KEY, '1')
  } catch {
    return
  }
}

export const hasKakaoReturn = () => {
  try {
    return sessionStorage.getItem(KAKAO_RETURN_KEY) === '1'
  } catch {
    return false
  }
}

export const clearKakaoReturn = () => {
  try {
    sessionStorage.removeItem(KAKAO_RETURN_KEY)
  } catch {
    return
  }
}
