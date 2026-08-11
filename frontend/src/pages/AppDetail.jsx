import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useApps, useDeleteApp } from '../hooks/useApps.js'
import { useReleases } from '../hooks/useReleases.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { errMessage } from '../api/client.js'
import { formatDate } from '../utils/format.js'
import ApkUpload from '../components/ApkUpload.jsx'
import ReleaseTimeline from '../components/ReleaseTimeline.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function AppDetail() {
  const { appId } = useParams()
  const navigate = useNavigate()
  const { data: apps } = useApps()
  const app = apps?.find((a) => a.appId === appId)
  const { data: releases, isLoading, error } = useReleases(appId)
  const deleteApp = useDeleteApp()
  const latest = releases?.[0]
  const [confirmDel, setConfirmDel] = useState(false)
  const [delError, setDelError] = useState('')

  useDocumentTitle(`${app?.name ?? appId} - Otto`)

  async function onConfirmDelete() {
    setDelError('')
    try {
      await deleteApp.mutateAsync(appId)
      navigate('/')
    } catch (err) {
      setDelError(errMessage(err, '앱 삭제에 실패했습니다'))
    }
  }

  return (
    <div className="rise">
      <Link to="/" className="text-sm text-muted transition-colors hover:text-ink">← 대시보드</Link>

      {/* 앱 헤더 */}
      <div className="mb-6 mt-3 flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl font-display text-2xl font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            {app?.iconUrl ? <img src={app.iconUrl} alt="" className="h-full w-full object-cover" /> : (app?.name?.[0] ?? '?')}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">{app?.name ?? appId}</h1>
            <p className="chip-mono mt-0.5 text-muted">{app?.packageId}</p>
          </div>
        </div>
        <button onClick={() => { setDelError(''); setConfirmDel(true) }} className="btn-ghost shrink-0 border px-3 py-1.5 text-sm hover:!text-danger" style={{ borderColor: 'var(--border)' }}>
          앱 삭제
        </button>
      </div>

      {/* 배포 상태 요약 (모바일 2열, 데스크톱 3열. 날짜 카드는 모바일에서 전체폭) */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="otto-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">배포중</div>
          <div className="mt-1 font-display text-xl font-bold">{latest ? `v${latest.versionName}` : '—'}</div>
        </div>
        <div className="otto-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">versionCode</div>
          <div className="mt-1 font-mono text-xl font-bold">{latest?.versionCode ?? '—'}</div>
        </div>
        <div className="otto-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">최근 배포</div>
          <div className="mt-1 text-xl font-bold">{latest ? formatDate(latest.createdAt) : '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_21rem]">
        <div>
          <h2 className="mb-4 font-display font-semibold">릴리스 타임라인</h2>
          {isLoading && <p className="text-muted">불러오는 중…</p>}
          {error && <p className="text-danger">{errMessage(error)}</p>}
          {releases && <ReleaseTimeline appId={appId} releases={releases} />}
        </div>
        <ApkUpload appId={appId} />
      </div>

      <ConfirmDialog
        open={confirmDel}
        title="앱 삭제"
        message={`앱 "${app?.name ?? appId}"과(와) 모든 릴리스·APK·아이콘이 삭제됩니다.\n되돌릴 수 없습니다.`}
        loading={deleteApp.isPending}
        error={delError}
        onConfirm={onConfirmDelete}
        onClose={() => setConfirmDel(false)}
      />
    </div>
  )
}
