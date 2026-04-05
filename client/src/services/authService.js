import api from './api.js'

export const registerUser = async (username, email, password) => {
  const { data } = await api.post('/auth/register', { username, email, password })
  localStorage.setItem('user', JSON.stringify(data))
  localStorage.setItem('token', data.token)
  return data
}

export const loginUser = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password })
  localStorage.setItem('user', JSON.stringify(data))
  localStorage.setItem('token', data.token)
  return data
}

export const logoutUser = () => {
  localStorage.removeItem('user')
  localStorage.removeItem('token')
}

export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('user'))
}