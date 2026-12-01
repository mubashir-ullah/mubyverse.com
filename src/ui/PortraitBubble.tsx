import { SITE } from '../config/site'
import { useStore } from '../store/useStore'
import { OverlayClose } from './OverlayClose'

/** Retro comic bubble with a short intro while the camera holds a live face portrait. */
export function PortraitBubble() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const open = stage === 'portrait'

  return (
    <div
      className={`portrait-bubble-wrap${open ? ' is-open' : ''}${transitioning && open ? ' is-busy' : ''}`}
      aria-hidden={!open}
      inert={!open}
    >
      <OverlayClose />
      <aside className="portrait-bubble" aria-live="polite">
        <p className="portrait-bubble-kicker">About</p>
        <h2>{SITE.name}</h2>
        <p className="portrait-bubble-tag">{SITE.tagline}</p>
        <p className="portrait-bubble-copy">{SITE.intro}</p>
      </aside>
    </div>
  )
}
