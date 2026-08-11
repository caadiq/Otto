import axios from 'axios'
import { useAuthStore } from '../stores/authStore.js'

// 같은 오리진의 /api로 호출(Caddy/vite proxy가 백엔드로 전달)
export const client = axios.create({ baseURL: '/api' })

// 요청마다 JWT를 Authorization 헤더에 주입
client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 401이면 토큰 만료/무효 → 로그아웃 처리
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(err)
  }
)

// 백엔드 에러({error:{code,message}})에서 메시지 추출
export function errMessage(err, fallback = '요청에 실패했습니다') {
  return err?.response?.data?.error?.message || err?.message || fallback
}
