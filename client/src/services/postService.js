import api from './api.js'

export const fetchPosts = async (page = 1, category = 'All', search = '') => {
  const { data } = await api.get('/posts', {
    params: { page, category, search },
  })
  return data
}

export const fetchPostById = async (id) => {
  const { data } = await api.get(`/posts/${id}`)
  return data
}

export const createPost = async (postData) => {
  const { data } = await api.post('/posts', postData)
  return data
}

export const updatePost = async (id, postData) => {
  const { data } = await api.put(`/posts/${id}`, postData)
  return data
}

export const deletePost = async (id) => {
  const { data } = await api.delete(`/posts/${id}`)
  return data
}

export const votePost = async (id, type) => {
  const { data } = await api.put(`/posts/${id}/vote`, { type })
  return data
}
