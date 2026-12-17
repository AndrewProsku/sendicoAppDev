import { useEffect, useState } from 'react'
import { getPopularCategories } from '@/api/categories'
import type { Category } from '@/models/category'

export function usePopularCategories() {
  const [items, setItems] = useState<Category[]>()
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    getPopularCategories().then(data => {
      if (active) {
        setItems(data)
      }
    }).catch(error => {
      if (__DEV__) {
        console.warn('[categories]', error.message)
      }
      if (active) {
        setFailed(true)
      }
    })
    return () => { active = false }
  }, [attempt])

  return { items, failed, retry() {
    setFailed(false)
    setAttempt(value => value + 1)
  } }
}
