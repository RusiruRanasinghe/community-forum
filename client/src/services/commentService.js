import api from './api.js'

export const fetchComments = async (postId) => {
  const { data } = await api.get(`/posts/${postId}/comments`)
  return data
}

export const createComment = async (postId, content, parentComment = null) => {
  const { data } = await api.post(`/posts/${postId}/comments`, {
    content,
    parentComment,
  })
  return data
}

export const deleteComment = async (commentId) => {
  const { data } = await api.delete(`/comments/${commentId}`)
  return data
}

export const voteComment = async (commentId) => {
  const { data } = await api.put(`/comments/${commentId}/vote`)
  return data
}
