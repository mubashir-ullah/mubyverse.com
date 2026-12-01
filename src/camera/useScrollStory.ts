import { useEffect } from 'react'
import { useStore } from '../store/useStore'

/** Roughly this many viewport-heights of wheel delta complete the arc. */
const SCROLL_VIEWPORTS = 2.9

/**
 * Virtual scroll for the intro camera. Active from the opening wide shot
 * so visitors never need an Enter button.
 */
export function useScrollStory() {
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const { stage, scrollProgress, setScrollProgress } = useStore.getState()
      if (stage !== 'wide' && stage !== 'intro' && stage !== 'idle') return
      e.preventDefault()
      const delta = e.deltaY / (window.innerHeight * SCROLL_VIEWPORTS)
      setScrollProgress(scrollProgress + delta)
    }

    let touchY = 0
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0
    }
    const onTouchMove = (e: TouchEvent) => {
      const { stage, scrollProgress, setScrollProgress } = useStore.getState()
      if (stage !== 'wide' && stage !== 'intro' && stage !== 'idle') return
      const y = e.touches[0]?.clientY ?? touchY
      const dy = touchY - y
      touchY = y
      if (Math.abs(dy) < 0.5) return
      e.preventDefault()
      setScrollProgress(scrollProgress + dy / (window.innerHeight * SCROLL_VIEWPORTS))
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [])
}
