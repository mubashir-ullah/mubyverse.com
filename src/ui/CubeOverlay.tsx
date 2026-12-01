import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  applyMove,
  isSolved,
  scrambleCube,
  type CubeState,
  type Move,
} from '../lib/rubiks'
import { useStore } from '../store/useStore'
import { CubePlay } from './CubePlay'
import { OverlayClose } from './OverlayClose'

/** Playable Rubik's cube — drag layers like the real thing. */
export function CubeOverlay() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const open = stage === 'cube'

  const [state, setState] = useState<CubeState>(() => scrambleCube(24).state)
  const [moves, setMoves] = useState(0)
  const [busy, setBusy] = useState(false)

  const solved = useMemo(() => isSolved(state), [state])
  const showSolved = solved && moves > 0

  useEffect(() => {
    if (!open) return
    setState(scrambleCube(24).state)
    setMoves(0)
    setBusy(false)
  }, [open])

  const onTurn = useCallback((move: Move) => {
    setBusy(true)
    setState((prev) => applyMove(prev, move))
    setMoves((n) => n + 1)
    // Allow the next drag after React commits new stickers.
    requestAnimationFrame(() => setBusy(false))
  }, [])

  const onScramble = useCallback(() => {
    if (busy) return
    setState(scrambleCube(24).state)
    setMoves(0)
  }, [busy])

  return (
    <div
      className={`cube-overlay${open ? ' is-open' : ''}${transitioning && open ? ' is-busy' : ''}`}
      aria-hidden={!open}
      inert={!open}
    >
      <OverlayClose />
      <div className="cube-shell" role="dialog" aria-label="Rubik's cube">
        <div className="cube-status" aria-live="polite">
          <span>{moves} moves</span>
          {showSolved && <span className="cube-solved">Solved</span>}
          <button
            type="button"
            className="cube-scramble"
            disabled={busy || transitioning}
            onClick={onScramble}
          >
            Scramble
          </button>
        </div>
        {open && <CubePlay state={state} busy={busy || transitioning} onTurn={onTurn} onScramble={onScramble} />}
        <p className="cube-play-footnote">Swipe faces to turn · Scramble resets · Esc to leave</p>
      </div>
    </div>
  )
}
