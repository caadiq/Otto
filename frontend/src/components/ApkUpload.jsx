import { useState, useRef } from 'react'
import { useUploadRelease } from '../hooks/useReleases.js'
import { errMessage } from '../api/client.js'
import { formatSize } from '../utils/format.js'

export default function ApkUpload({ appId }) {
  const [file, setFile] = useState(null)
  const [changelog, setChangelog] = useState('')
  const [mandatory, setMandatory] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const inputRef = useRef(null)
  const upload = useUploadRelease(appId)

  function pick(f) {
    if (!f) return
    if (!f.name.toLowerCase().endsWith('.apk')) {
      setError('.apk 파일만 업로드할 수 있습니다')
      return
    }
    setError('')
    setDone(null)
    setFile(f)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    pick(e.dataTransfer.files?.[0])
  }

  async function onUpload() {
    if (!file) return
    setError('')
    setProgress(0)
    try {
      const release = await upload.mutateAsync({ apk: file, changelog, mandatory, onProgress: setProgress })
      setDone(release)
      setFile(null)
      setChangelog('')
      setMandatory(false)
      setProgress(0)
    } catch (err) {
      setError(errMessage(err, '업로드에 실패했습니다'))
    }
  }

  const pct = Math.round(progress * 100)

  return (
    <div className="otto-card h-fit p-5 lg:sticky lg:top-24">
      <h3 className="mb-4 font-display font-semibold">새 릴리스 업로드</h3>

      {/* 드롭존 */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="grid cursor-pointer place-items-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-all duration-150"
        style={{
          borderColor: dragOver ? 'var(--accent)' : 'var(--border-strong)',
          background: dragOver ? 'var(--accent-soft)' : 'transparent',
        }}
      >
        <input ref={inputRef} type="file" accept=".apk" hidden onChange={(e) => pick(e.target.files?.[0])} />
        {file ? (
          <div>
            <div className="chip-mono break-all font-medium text-ink">{file.name}</div>
            <div className="mt-1 text-sm text-muted">{formatSize(file.size)}</div>
          </div>
        ) : (
          <div className="text-muted">
            <div className="mb-2 text-2xl" style={{ color: 'var(--accent)' }}>⬆</div>
            <div className="text-sm">APK를 끌어다 놓거나 <span className="font-medium text-ink">클릭해 선택</span></div>
          </div>
        )}
      </div>

      <label className="mb-1.5 mt-4 block text-sm font-medium text-muted">변경사항 (changelog)</label>
      <textarea
        value={changelog}
        onChange={(e) => setChangelog(e.target.value)}
        rows={3}
        placeholder="이번 버전에서 바뀐 점"
        className="otto-input resize-none"
      />

      {/* mandatory 토글 스위치 */}
      <button
        type="button"
        onClick={() => setMandatory((v) => !v)}
        className="mt-4 flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="text-sm">
          <span className="font-medium">강제 업데이트</span>
          <span className="mt-0.5 block text-xs text-muted">사용자가 건너뛸 수 없음</span>
        </span>
        <span
          className="relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200"
          style={{ background: mandatory ? 'var(--accent)' : 'var(--border-strong)' }}
        >
          <span
            className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200"
            style={{ left: mandatory ? '22px' : '2px' }}
          />
        </span>
      </button>

      {upload.isPending && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--surface-2)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
          </div>
          <div className="mt-1 text-right chip-mono text-xs text-muted">{pct}%</div>
        </div>
      )}

      {error && <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
      {done && (
        <p className="mt-3 rounded-lg px-3 py-2 text-sm" style={{ background: 'color-mix(in srgb, var(--good) 12%, transparent)', color: 'var(--good)' }}>
          ✓ v{done.versionName} (code {done.versionCode}) 업로드 완료
        </p>
      )}

      <button onClick={onUpload} disabled={!file || upload.isPending} className="btn-accent mt-4 w-full py-2.5">
        {upload.isPending ? `업로드 중… ${pct}%` : '업로드'}
      </button>
    </div>
  )
}
