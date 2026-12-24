const OFFLINE_MESSAGE = '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요'
const FAILED_MESSAGE = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요'

const FIELD_NAMES = { email: 'email', password: 'pw', nickname: 'nick' }

const createError = (message, status, fields = {}) =>
  Object.assign(new Error(message), { status, fields })

const toFields = (body) => {
  const fields = {}
  for (const [name, text] of Object.entries(body)) {
    if (FIELD_NAMES[name]) fields[FIELD_NAMES[name]] = text
  }
  return fields
}

const getCsrfToken = () => {
  const cookie = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))
  return cookie ? cookie.slice('XSRF-TOKEN='.length) : ''
}

const send = async (method, path, body) => {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = getCsrfToken()

  let res
  try {
    res = await fetch(path, { method, headers, body: body && JSON.stringify(body) })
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

  const errorBody = res.status === 400 ? await res.json().catch(() => ({})) : {}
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
