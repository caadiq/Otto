import { useState } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { useApps } from '../hooks/useApps.js'
import { useAuthStore } from '../stores/authStore.js'
import BrandMark from './BrandMark.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import Modal from './Modal.jsx'
import AppForm from './AppForm.jsx'

function AppNav({ apps, onPick }) {
  return (
    <nav className="flex flex-col gap-1">
      {apps?.map((app) => (
        <NavLink
          key={app.appId}
          to={`/apps/${app.appId}`}
          onClick={onPick}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <span
            className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg text-xs font-bold"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {app.iconUrl ? <img src={app.iconUrl} alt="" className="h-full w-full object-cover" /> : app.name?.[0] ?? '?'}
          </span>
          <span className="truncate text-sm font-medium">{app.name}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function Shell() {
  const { data: apps } = useApps()
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)

  function doLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      {/* ── 데스크톱 사이드바 ── */}
      <aside
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r px-3 py-5 lg:flex"
        style={{ borderColor: 'var(--border)', background: 'color-mix(in srgb, var(--surface) 55%, var(--bg))' }}
      >
        <Link to="/" className="mb-7 flex items-center gap-3 px-2">
          <BrandMark size={34} broadcast />
          <div className="leading-none">
            <div className="font-display text-lg font-bold tracking-tight">Otto</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted">OTA Deploy</div>
          </div>
        </Link>

        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">앱</span>
          <span className="chip-mono text-xs text-muted">{apps?.length ?? 0}</span>
        </div>

        <div className="-mx-1 flex-1 overflow-y-auto px-1">
          <AppNav apps={apps} />
          {apps && apps.length === 0 && (
            <p className="px-2 py-3 text-xs text-muted">등록된 앱이 없습니다</p>
          )}
        </div>

        <button onClick={() => setAdding(true)} className="btn-accent mt-3 w-full py-2 text-sm">+ 새 앱</button>

        <div className="mt-4 flex items-center justify-between border-t px-1 pt-4" style={{ borderColor: 'var(--border)' }}>
          <ThemeToggle />
          <button onClick={doLogout} className="btn-ghost px-3 py-1.5 text-sm">로그아웃</button>
        </div>
      </aside>

      {/* ── 모바일 상단바 + 가로 앱 칩 ── */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-20 border-b backdrop-blur-md lg:hidden"
          style={{ background: 'color-mix(in srgb, var(--bg) 80%, transparent)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark size={30} />
              <span className="font-display text-lg font-bold">Otto</span>
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button onClick={doLogout} className="btn-ghost px-2.5 py-1.5 text-sm">로그아웃</button>
            </div>
          </div>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-3">
            {apps?.map((app) => (
              <NavLink
                key={app.appId}
                to={`/apps/${app.appId}`}
                className={({ isActive }) => `nav-item whitespace-nowrap ${isActive ? 'active' : ''}`}
              >
                <span className="text-sm font-medium">{app.name}</span>
              </NavLink>
            ))}
            <button onClick={() => setAdding(true)} className="nav-item whitespace-nowrap text-sm">+ 새 앱</button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl px-6 py-9">
          <Outlet context={{ openAddApp: () => setAdding(true) }} />
        </main>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)}>
        <AppForm onDone={() => setAdding(false)} />
      </Modal>
    </div>
  )
}
