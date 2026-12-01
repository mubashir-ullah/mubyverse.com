import { useEffect } from 'react'
import { canOpenProps, isFocusStage, useStore } from '../store/useStore'

/** Arrow/Page/Space scroll the intro; P/C/R/M/K open desk props while idle. */
export function useKeyboardStory() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable) {
        return
      }

      const { stage, scrollProgress, setScrollProgress, openFocus, transitioning } = useStore.getState()

      if (isFocusStage(stage)) return

      if (stage === 'wide' || stage === 'intro' || stage === 'idle') {
        const step = 0.08
        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
          e.preventDefault()
          setScrollProgress(scrollProgress + step)
          return
        }
        if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          e.preventDefault()
          setScrollProgress(scrollProgress - step)
          return
        }
      }

      if (canOpenProps(stage) && !transitioning) {
        const key = e.key.toLowerCase()
        if (key === 'p') openFocus('portrait')
        if (key === 'c') openFocus('computer')
        if (key === 'r') openFocus('resume')
        if (key === 'm') openFocus('recorder')
        if (key === 'k') openFocus('cube')
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
