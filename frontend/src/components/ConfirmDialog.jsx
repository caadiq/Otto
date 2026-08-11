import { AlertTriangle, Trash2 } from 'lucide-react'
import Modal from './Modal.jsx'

// 재사용 확인 다이얼로그(기본 위험/삭제용). fromis_9 ConfirmDialog 스타일 참고.
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = '삭제',
  danger = true,
  loading = false,
  error = '',
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={onClose} dismissable={!loading}>
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
          style={{
            background: danger ? 'color-mix(in srgb, var(--danger) 14%, transparent)' : 'var(--accent-soft)',
            color: danger ? 'var(--danger)' : 'var(--accent)',
          }}
        >
          <AlertTriangle size={20} />
        </span>
        <h2 className="font-display text-lg font-bold">{title}</h2>
      </div>

      {message && <div className="mt-4 whitespace-pre-line text-sm text-muted">{message}</div>}
      {error && <p className="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} disabled={loading} className="btn-ghost px-4 py-2 disabled:opacity-50">
          취소
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`${danger ? 'btn-danger' : 'btn-accent'} flex items-center gap-2 px-4 py-2`}
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              처리 중…
            </>
          ) : (
            <>
              <Trash2 size={16} />
              {confirmLabel}
            </>
          )}
        </button>
      </div>
    </Modal>
  )
}
