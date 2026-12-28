import { fetchDeezerPreview, searchMusic } from './api'

export const searchTracks = (term) => searchMusic(term)

export const getDeezerPreview = async (deezerId) => {
  const { previewUrl } = await fetchDeezerPreview(deezerId)
  return previewUrl
}
