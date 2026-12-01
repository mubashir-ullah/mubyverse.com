import { useEffect } from 'react'
import { useOs } from '../store/useOs'
import { isFocusStage, useStore, type FocusMode } from '../store/useStore'

const TITLES: Record<FocusMode, string> = {
  computer: 'Computer',
  resume: 'Resume',
  recorder: 'Cassette',
  portrait: 'About',
  cube: 'Cube',
}

/** Back control + Escape while a desk prop is focused. */
export function ModeChrome() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const returnToIdle = useStore((s) => s.returnToIdle)
  const focused = isFocusStage(stage)

  useEffect(() => {
    if (!focused) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' && e.key !== 'Backspace') return
      // Still-OS closes its own window on the first Esc.
      if (stage === 'computer' && useOs.getState().app) return
      e.preventDefault()
      returnToIdle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focused, returnToIdle, stage])

  // Computer / cube overlays carry their own close controls.
  if (!focused || stage === 'computer' || stage === 'cube') return null

  return (
    <div className={`mode-chrome${transitioning ? ' is-busy' : ''}`}>
      {stage !== 'portrait' && <p className="mode-chrome-title">{TITLES[stage]}</p>}
      <button type="button" className="mode-back" onClick={() => returnToIdle()} disabled={transitioning}>
        Back
      </button>
      <span className="mode-chrome-hint">Esc</span>
    </div>
  )
}
