import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · RestoPlus` : 'RestoPlus — Restaurant & Online Ordering'
  }, [title])
}
