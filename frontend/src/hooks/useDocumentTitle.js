import { useEffect } from 'react'

// 브라우저 탭 제목 설정
export function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = title
  }, [title])
}
