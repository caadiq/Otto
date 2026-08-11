import { Link, useOutletContext } from 'react-router-dom'
import { useApps } from '../hooks/useApps.js'
import { useStats } from '../hooks/useStats.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { errMessage } from '../api/client.js'
import { formatDate } from '../utils/format.js'

function Stat({ label, value, small }) {
  return (
    <div className="otto-card p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className={`mt-2 font-display font-bold ${small ? 'text-lg' : 'text-2xl'}`}>{value}</div>
    </div>
  )
}

export default function Overview() {
  const { data: apps, isLoading, error } = useApps()
  const { data: stats } = useStats()
  const { openAddApp } = useOutletContext()
  useDocumentTitle('Otto - 앱 배포 관리')

  return (
    <div className="rise">
      <div className="mb-7">
        <h1 className="font-display text-3xl font-bold tracking-tight">대시보드</h1>
        <p className="mt-1 text-sm text-muted">Over-the-air로 자가 업데이트되는 앱들</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="등록된 앱" value={stats?.appCount ?? apps?.length ?? '—'} />
        <Stat label="총 릴리스" value={stats?.releaseCount ?? '—'} />
        <Stat label="최근 배포" value={stats?.lastReleaseAt ? formatDate(stats.lastReleaseAt) : '없음'} small />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">앱</h2>
        <button onClick={openAddApp} className="btn-accent px-4 py-2 text-sm">+ 새 앱</button>
      </div>

      {isLoading && <p className="text-muted">불러오는 중…</p>}
      {error && <p className="text-danger">{errMessage(error)}</p>}

      {apps && apps.length === 0 && (
        <div className="otto-card grid place-items-center p-14 text-center" style={{ boxShadow: 'none', borderStyle: 'dashed' }}>
          <p className="text-muted">
            아직 등록된 앱이 없습니다. <button onClick={openAddApp} className="font-medium text-accent underline-offset-2 hover:underline">새 앱</button>을 추가해 보세요.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {apps?.map((app, i) => (
          <Link
            key={app.appId}
            to={`/apps/${app.appId}`}
            className="rise group otto-card flex items-center gap-4 p-4 transition-transform duration-200 hover:-translate-y-0.5"
            style={{ animationDelay: `${i * 55}ms` }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl font-display text-lg font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              {app.iconUrl ? <img src={app.iconUrl} alt="" className="h-full w-full object-cover" /> : app.name?.[0] ?? '?'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-base font-semibold">{app.name}</div>
              <div className="chip-mono truncate text-muted">{app.packageId}</div>
            </div>
            <span className="text-borderstrong transition-colors group-hover:text-accent">→</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
