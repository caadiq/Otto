// Otto 브랜드 마크: 라운드 사각형 + 위로 향한 화살(OTA 업데이트 푸시).
// broadcast=true면 신호 송출 링 애니메이션을 두른다.
export default function BrandMark({ size = 36, broadcast = false }) {
  const r = Math.round(size * 0.3)
  return (
    <span
      className={broadcast ? 'broadcast inline-grid' : 'inline-grid'}
      style={{
        width: size,
        height: size,
        placeItems: 'center',
        borderRadius: r,
        background: 'var(--accent)',
        color: 'var(--accent-fg)',
        boxShadow: '0 3px 14px -3px color-mix(in srgb, var(--accent) 65%, transparent)',
      }}
    >
      <svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V6" />
        <path d="M6 11l6-6 6 6" />
      </svg>
    </span>
  )
}
