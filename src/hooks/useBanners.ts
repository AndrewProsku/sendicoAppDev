import { useEffect, useState } from 'react'
import { getBanners } from '@/api/banners'
import type { Banner } from '@/models/banner'

export function useBanners() {
  const [items,setItems] = useState<Banner[]>()
  const [failed,setFailed] = useState(false)
  const [attempt,setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    getBanners().then(data => {
      if (active) {
        setItems(data)
      }
    })
      .catch(error => {
        if (__DEV__) {
          console.warn('[banners]', error instanceof Error ? error.message : 'Request failed')
        }
        if (active) {
          setFailed(true)
        }
      })
    return () => { active = false }
  }, [attempt])

  function retry() {
    setFailed(false)
    setAttempt(value => value + 1)
  }

  return { items, failed, retry }
}
