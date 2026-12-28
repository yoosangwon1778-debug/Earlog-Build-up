const KEY = 'earlog-draft'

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
