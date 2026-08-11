import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/auth.js'
import { errMessage } from '../api/client.js'
import { useAuthStore } from '../stores/authStore.js'
import { useThemeStore } from '../stores/themeStore.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import BrandMark from '../components/BrandMark.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setToken = useAuthStore((s) => s.setToken)
  const navigate = useNavigate()
  // 테마 토글이 마운트되도록 구독(스위치가 즉시 반영)
  useThemeStore((s) => s.theme)
  useDocumentTitle('Otto - 로그인')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const token = await login(username, password)
      setToken(token)
      navigate('/', { replace: true })
    } catch (err) {
      setError(errMessage(err, '로그인에 실패했습니다'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* 좌측 히어로 */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex" style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-[0.10]"
          style={{ background: 'radial-gradient(circle, var(--accent), transparent 62%)' }}
        />
        <div className="flex items-center gap-3">
          <BrandMark size={40} broadcast />
          <div className="leading-none">
            <div className="font-display text-xl font-bold">Otto</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.22em] text-muted">OTA Deploy</div>
          </div>
        </div>

        <div className="relative">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
            앱이 스스로<br />업데이트되는<br /><span style={{ color: 'var(--accent)' }}>가장 짧은 거리.</span>
          </h1>
          <p className="mt-4 max-w-sm text-muted">
            APK를 올리면 끝. 각 앱이 실행할 때 Otto를 확인해
            최신 버전을 받아 스스로 설치합니다.
          </p>
        </div>

        {/* 자가 호스팅 환경마다 주소가 다르므로 접속 중인 호스트를 그대로 보여준다 */}
        <div className="chip-mono text-xs text-muted">{window.location.host} · over-the-air</div>
      </div>

      {/* 우측 폼 */}
      <div className="relative flex items-center justify-center px-6 py-12">
        <div className="absolute right-5 top-5"><ThemeToggle /></div>
        <form onSubmit={onSubmit} className="rise w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <BrandMark size={40} broadcast />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight">로그인</h2>
          <p className="mt-1 mb-7 text-sm text-muted">앱 배포 관리 콘솔</p>

          <label className="mb-1.5 block text-sm font-medium text-muted">아이디</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoFocus className="otto-input mb-4" />

          <label className="mb-1.5 block text-sm font-medium text-muted">비밀번호</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="otto-input mb-5" />

          {error && <p className="mb-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

          <button type="submit" disabled={loading} className="btn-accent w-full py-2.5">
            {loading ? '로그인 중…' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  )
}
