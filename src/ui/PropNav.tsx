import { useStore, type FocusMode } from '../store/useStore'

const ITEMS: { id: FocusMode; label: string; key: string }[] = [
  { id: 'portrait', label: 'About', key: 'P' },
  { id: 'computer', label: 'Computer', key: 'C' },
  { id: 'resume', label: 'Resume', key: 'R' },
  { id: 'recorder', label: 'Cassette', key: 'M' },
  { id: 'cube', label: 'Cube', key: 'K' },
]

/** Keyboard- and touch-friendly desk prop entry while idle. */
export function PropNav() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const openFocus = useStore((s) => s.openFocus)
  // Only after the scroll journey parks at the desk.
  const visible = stage === 'idle' && !transitioning

  return (
    <nav className={`prop-nav${visible ? ' is-visible' : ''}`} aria-label="Desk objects" inert={!visible}>
      {ITEMS.map((item) => (
        <button key={item.id} type="button" onClick={() => openFocus(item.id)}>
          <span>{item.label}</span>
          <kbd>{item.key}</kbd>
        </button>
      ))}
    </nav>
  )
}
