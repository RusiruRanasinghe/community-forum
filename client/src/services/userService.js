import api from './api.js'

export const fetchUserProfile = async (username) => {
  const { data } = await api.get(`/users/${username}`)
  return data
}

export const updateProfile = async (profileData) => {
  const { data } = await api.put('/users/me', profileData)
  return data
}