import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// JWT 토큰을 localStorage에 보존(새로고침해도 로그인 유지)
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      setToken: (token) => set({ token }),
      logout: () => set({ token: null }),
    }),
    { name: 'otto-auth' }
  )
)
