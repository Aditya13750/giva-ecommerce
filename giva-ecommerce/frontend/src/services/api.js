import axios from 'axios'

const configuredUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000').replace(/\/$/, '')
const api = axios.create({
  baseURL: configuredUrl.endsWith('/api') ? configuredUrl : `${configuredUrl}/api`,
  timeout: 60000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('giva_access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
