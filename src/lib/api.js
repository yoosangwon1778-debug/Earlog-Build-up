const OFFLINE_MESSAGE = '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요'
const FAILED_MESSAGE = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요'

const RECORD_FIELDS = [
  'date', 'song', 'artist', 'region', 'genre', 'mood', 'story', 'tags',
  'photoUrl', 'coverUrl', 'musicUrl', 'previewUrl', 'deezerId', 'coverChecked',
]

const FIELD_NAMES = {
  email: 'email',
  password: 'pw',
  nickname: 'nick',
  photo: 'photo',
  ...Object.fromEntries(RECORD_FIELDS.map((name) => [name, name])),
}

const createError = (message, status, fields = {}) =>
  Object.assign(new Error(message), { status, fields })

const toFields = (body) => {
  const fields = {}
  for (const [key, text] of Object.entries(body)) {
    const name = FIELD_NAMES[key.replace(/\[\d+\]$/, '')]
    if (name) fields[name] = text
  }
  return fields
}

const getCsrfToken = () => {
  const cookie = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))
  return cookie ? cookie.slice('XSRF-TOKEN='.length) : ''
}

const send = async (method, path, body) => {
  const isForm = body instanceof FormData
  const headers = {}
  if (body && !isForm) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = getCsrfToken()

  let res
  try {
    res = await fetch(path, {
      method,
      headers,
      body: body && !isForm ? JSON.stringify(body) : body,
    })
  } catch {
    throw createError(OFFLINE_MESSAGE, 0)
  }
  if ([502, 503, 504].includes(res.status)) throw createError(OFFLINE_MESSAGE, res.status)
  return res
}

const request = async (method, path, body) => {
  if (method !== 'GET' && !getCsrfToken()) await send('GET', '/api/me')

  const res = await send(method, path, body)
  if (res.status === 204) return null
  if (res.ok) return res.json()

  const errorBody = [400, 413].includes(res.status) ? await res.json().catch(() => ({})) : {}
  throw createError(FAILED_MESSAGE, res.status, toFields(errorBody))
}

export const signup = ({ email, password, nickname }) =>
  request('POST', '/api/auth/signup', { email, password, nickname })

export const login = ({ email, password }) =>
  request('POST', '/api/auth/login', { email, password })

export const logout = () => request('POST', '/api/auth/logout')

export const getMe = async () => {
  try {
    return await request('GET', '/api/me')
  } catch (error) {
    if (error.status === 401) return null
    throw error
  }
}

export const changeNickname = (nickname) => request('PATCH', '/api/me', { nickname })

const toRecordBody = (record) =>
  Object.fromEntries(RECORD_FIELDS.map((name) => [name, record[name]]))

export const getRecords = () => request('GET', '/api/records')

export const createRecord = (record) => request('POST', '/api/records', toRecordBody(record))

export const updateRecord = (id, record) =>
  request('PUT', `/api/records/${id}`, toRecordBody(record))

export const deleteRecord = (id) => request('DELETE', `/api/records/${id}`)

export const uploadPhoto = async (blob) => {
  const form = new FormData()
  form.append('photo', blob, 'photo.jpg')
  const { photoUrl } = await request('POST', '/api/photos', form)
  return photoUrl
}

export const searchMusic = (term) =>
  request('GET', `/api/music/search?q=${encodeURIComponent(term)}`)

export const fetchDeezerPreview = (deezerId) =>
  request('GET', `/api/music/deezer/${encodeURIComponent(deezerId)}/preview`)

export const searchYoutube = (term) =>
  request('GET', `/api/videos/search?q=${encodeURIComponent(term)}`)
