import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('travelvista_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const errorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) return error.response?.data?.detail || error.message
  return 'Something went wrong. Please try again.'
}
