import { useState, useRef } from 'react'
import { useCreateApp } from '../hooks/useApps.js'
import { errMessage } from '../api/client.js'
import { resizeToSquarePng } from '../utils/image.js'

// 새 앱 등록 폼(모달 내용). onDone()으로 닫기.
export default function AppForm({ onDone }) {
  const [form, setForm] = useState({ appId: '', name: '', packageId: '' })
  const [iconBlob, setIconBlob] = useState(null)
  const [iconPreview, setIconPreview] = useState(null)
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const createApp = useCreateApp()

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  async function pickIcon(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 가능합니다')
      return
    }
    setError('')
    try {
      const blob = await resizeToSquarePng(file, 128)
      setIconBlob(blob)
      setIconPreview(URL.createObjectURL(blob))
    } catch (err) {
      setError(err.message || '이미지 처리에 실패했습니다')
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await createApp.mutateAsync({
        appId: form.appId.trim(),
        name: form.name.trim(),
        packageId: form.packageId.trim(),
        icon: iconBlob || undefined,
      })
      onDone()
    } catch (err) {
      setError(errMessage(err, '앱 생성에 실패했습니다'))
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="font-display text-lg font-bold">새 앱 등록</h2>

      {/* 아이콘 업로드 */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors hover:border-[color:var(--accent)]"
          style={{ borderColor: 'var(--border-strong)', background: iconPreview ? 'transparent' : 'var(--surface-2)' }}
        >
          {iconPreview ? (
            <img src={iconPreview} alt="아이콘 미리보기" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xl" style={{ color: 'var(--accent)' }}>＋</span>
          )}
        </button>
        <div className="text-sm">
          <div className="font-medium">앱 아이콘</div>
          <button type="button" onClick={() => inputRef.current?.click()} className="text-accent underline-offset-2 hover:underline">
            이미지 선택
          </button>
          {iconBlob && (
            <button type="button" onClick={() => { setIconBlob(null); setIconPreview(null) }} className="ml-3 text-muted hover:text-danger">
              제거
            </button>
          )}
          <p className="mt-0.5 text-xs text-muted">정사각 권장. 자동으로 128px로 맞춰집니다.</p>
        </div>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => pickIcon(e.target.files?.[0])} />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-muted">appId <span className="text-muted/60">(슬러그)</span></label>
        <input value={form.appId} onChange={(e) => set('appId', e.target.value)} placeholder="restday" autoFocus className="otto-input chip-mono" />
        <p className="mt-1 text-xs text-muted">URL·저장 키에 쓰는 식별자. 영문 소문자·숫자.</p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-muted">이름</label>
        <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="근무관리" className="otto-input" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-muted">packageId</label>
        <input value={form.packageId} onChange={(e) => set('packageId', e.target.value)} placeholder="com.caadiq.restday" className="otto-input chip-mono" />
        <p className="mt-1 text-xs text-muted">APK의 패키지명과 일치해야 업로드됩니다.</p>
      </div>

      {error && <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onDone} className="btn-ghost px-4 py-2">취소</button>
        <button type="submit" disabled={createApp.isPending} className="btn-accent px-4 py-2">
          {createApp.isPending ? '생성 중…' : '등록'}
        </button>
      </div>
    </form>
  )
}
