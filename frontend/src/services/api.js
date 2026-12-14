import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

const ACCESS_TOKEN_KEY = 'friends_brand_access_token'
const REFRESH_TOKEN_KEY = 'friends_brand_refresh_token'

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function saveTokens({ access_token: accessToken, refresh_token: refreshToken }) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise = null

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status !== 401 || originalRequest?._retry || !getRefreshToken()) {
      return Promise.reject(error)
    }
    originalRequest._retry = true
    refreshPromise ||= axios.post(`${api.defaults.baseURL}/auth/refresh`, { refresh_token: getRefreshToken() })
      .then(({ data }) => {
        saveTokens(data)
        return data.access_token
      })
      .catch((refreshError) => {
        clearTokens()
        throw refreshError
      })
      .finally(() => { refreshPromise = null })
    try {
      const accessToken = await refreshPromise
      originalRequest.headers.Authorization = `Bearer ${accessToken}`
      return api(originalRequest)
    } catch (refreshError) {
      return Promise.reject(refreshError)
    }
  },
)

export default api
