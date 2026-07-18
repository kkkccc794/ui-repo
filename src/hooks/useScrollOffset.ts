import { useEffect, useState } from 'react'

/** Gentle scroll progress for Sakhi companion follow motion */
export function useScrollOffset() {
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      setOffset(window.scrollY * 0.08)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return offset
}
