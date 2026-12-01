import { useStore } from '../store/useStore'

/**
 * Opening scroll cue, then welcome copy as the camera story begins.
 */
export function TitleOverlay() {
  const stage = useStore((s) => s.stage)
  const progress = useStore((s) => s.scrollProgress)
  const showCue = (stage === 'wide' || stage === 'intro') && progress < 0.12
  // Welcome fades in after the first scroll, then softens out toward the desk.
  const showWelcome = stage === 'intro' && progress > 0.04 && progress < 0.62

  return (
    <>
      <div className={`scroll-cue${showCue ? ' is-visible' : ''}`} aria-hidden={!showCue}>
        <div className="scroll-mouse" aria-hidden>
          <span className="scroll-mouse-wheel" />
        </div>
        <p className="scroll-cue-label">Scroll</p>
      </div>

      <p className={`welcome-mark${showWelcome ? ' is-visible' : ''}`} aria-hidden={!showWelcome}>
        Hey — welcome to <em>mubyverse</em>
      </p>
    </>
  )
}
