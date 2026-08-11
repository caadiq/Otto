import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// 라이트 기본. 토글 시 <html>.dark 클래스로 반영(themeStore 구독은 App에서).
export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      toggle: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'otto-theme' }
  )
)
