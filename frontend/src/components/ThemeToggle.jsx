import { useThemeStore } from '../stores/themeStore.js'

// 라이트/다크 전환 스위치. 트랙 안에서 노브가 슬라이드하며 해/달 아이콘이 바뀜.
export default function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)
  const dark = theme === 'dark'

  return (
    <button
      onClick={toggle}
      aria-label="테마 전환"
      title={dark ? '라이트 모드로' : '다크 모드로'}
      className="relative h-8 w-[58px] rounded-full border transition-colors duration-300"
      style={{
        background: dark ? 'var(--surface-2)' : 'var(--bg-2)',
        borderColor: 'var(--border-strong)',
      }}
    >
      {/* 노브 */}
      <span
        className="absolute top-1 grid h-6 w-6 place-items-center rounded-full text-[13px] shadow transition-all duration-300"
        style={{
          left: dark ? '28px' : '4px',
          background: 'var(--surface)',
          color: 'var(--accent)',
        }}
      >
        {dark ? '☾' : '☀'}
      </span>
    </button>
  )
}
