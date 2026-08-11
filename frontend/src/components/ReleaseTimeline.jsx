import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { useDeleteRelease } from '../hooks/useReleases.js'
import { getReleaseDownloadUrl } from '../api/releases.js'
import { errMessage } from '../api/client.js'
import { formatSize, formatDate } from '../utils/format.js'
import ConfirmDialog from './ConfirmDialog.jsx'

export default function ReleaseTimeline({ appId, releases }) {
  const del = useDeleteRelease(appId)
  const [pending, setPending] = useState(null) // 삭제 대기 release
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(null) // 다운로드 중 versionCode

  function ask(release) {
    setError('')
    setPending(release)
  }

  async function onDownload(r) {
    setDownloading(r.versionCode)
    try {
      const url = await getReleaseDownloadUrl(appId, r.versionCode)
      const a = document.createElement('a')
      a.href = url
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (err) {
      alert(errMessage(err, '다운로드에 실패했습니다'))
    } finally {
      setDownloading(null)
    }
  }

  async function onConfirm() {
    setError('')
    try {
      await del.mutateAsync(pending.versionCode)
      setPending(null)
    } catch (err) {
      setError(errMessage(err, '삭제에 실패했습니다'))
    }
  }

  if (!releases?.length) {
    return (
      <div className="otto-card grid place-items-center p-12 text-center text-muted" style={{ boxShadow: 'none', borderStyle: 'dashed' }}>
        아직 릴리스가 없습니다. 오른쪽에서 APK를 업로드하세요.
      </div>
    )
  }

  return (
    <>
    <ol className="relative ml-1">
      {/* 세로 연결선 */}
      <span className="absolute bottom-2 left-[9px] top-2 w-px" style={{ background: 'var(--border-strong)' }} />

      {releases.map((r, i) => {
        const latest = i === 0
        return (
          <li key={r.id} className="relative pl-9 pb-3">
            {/* 노드 (라인 중심에 정렬) */}
            <span
              className={`absolute left-[9px] top-[18px] grid h-[15px] w-[15px] -translate-x-1/2 place-items-center rounded-full ${latest ? 'live-dot' : ''}`}
              style={{
                background: latest ? 'var(--accent)' : 'var(--surface)',
                border: `2px solid ${latest ? 'var(--accent)' : 'var(--border-strong)'}`,
              }}
            />
            <div
              className="otto-card p-4 transition-colors"
              style={latest ? { borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border))' } : undefined}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-bold tracking-tight">v{r.versionName}</span>
                  <span className="chip-mono rounded-md px-1.5 py-0.5 text-xs" style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}>
                    code {r.versionCode}
                  </span>
                  {latest && (
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: 'color-mix(in srgb, var(--good) 16%, transparent)', color: 'var(--good)' }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--good)' }} />
                      배포중
                    </span>
                  )}
                  {r.mandatory && (
                    <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: 'color-mix(in srgb, var(--warn) 18%, transparent)', color: 'var(--warn)' }}>
                      필수
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => onDownload(r)}
                    disabled={downloading === r.versionCode}
                    title="APK 다운로드"
                    aria-label="APK 다운로드"
                    className="grid h-7 w-7 place-items-center rounded-lg text-good transition-colors hover:bg-surface2 disabled:opacity-50"
                  >
                    {downloading === r.versionCode ? (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : (
                      <Download size={16} />
                    )}
                  </button>
                  <button
                    onClick={() => ask(r)}
                    title="릴리스 삭제"
                    aria-label="릴리스 삭제"
                    className="grid h-7 w-7 place-items-center rounded-lg text-danger transition-colors hover:bg-surface2"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {r.changelog && <p className="mt-2 whitespace-pre-wrap text-sm text-ink/90">{r.changelog}</p>}

              <div className="chip-mono mt-3 flex items-center gap-3 text-xs text-muted">
                <span>{formatSize(r.size)}</span>
                <span style={{ color: 'var(--border-strong)' }}>·</span>
                <span>{formatDate(r.createdAt)}</span>
              </div>
            </div>
          </li>
        )
      })}
    </ol>

    <ConfirmDialog
      open={pending != null}
      title="릴리스 삭제"
      message={pending ? `v${pending.versionName} (code ${pending.versionCode})을(를) 삭제합니다.\nAPK 파일도 함께 삭제되며 되돌릴 수 없습니다.` : ''}
      loading={del.isPending}
      error={error}
      onConfirm={onConfirm}
      onClose={() => setPending(null)}
    />
    </>
  )
}
