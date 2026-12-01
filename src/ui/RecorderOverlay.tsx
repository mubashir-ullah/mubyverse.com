import { useState } from 'react'
import { PLAYLIST } from '../config/playlist'
import { useAudio } from '../store/useAudio'
import { useStore } from '../store/useStore'
import { OverlayClose } from './OverlayClose'

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

/** Full-screen Sony-style deck UI when the cassette is focused. */
export function RecorderOverlay() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const open = stage === 'recorder'

  const index = useAudio((s) => s.index)
  const playing = useAudio((s) => s.playing)
  const currentTime = useAudio((s) => s.currentTime)
  const duration = useAudio((s) => s.duration)
  const rate = useAudio((s) => s.rate)
  const error = useAudio((s) => s.error)
  const toggle = useAudio((s) => s.toggle)
  const next = useAudio((s) => s.next)
  const prev = useAudio((s) => s.prev)
  const seek = useAudio((s) => s.seek)
  const fastForward = useAudio((s) => s.fastForward)
  const skipAhead = useAudio((s) => s.skipAhead)

  const track = PLAYLIST[index] ?? PLAYLIST[0]
  const [coverFailed, setCoverFailed] = useState<Record<string, boolean>>({})

  return (
    <div
      className={`recorder-overlay${open ? ' is-open' : ''}${transitioning && open ? ' is-busy' : ''}`}
      aria-hidden={!open}
      inert={!open}
    >
      <OverlayClose />
      <div className="deck-panel">
        <p className="deck-brand">SONY</p>

        <div className="deck-display">
          <div className="deck-cover-wrap">
            {!coverFailed[track.id] ? (
              <img
                className="deck-cover"
                src={track.cover}
                alt=""
                onError={() => setCoverFailed((m) => ({ ...m, [track.id]: true }))}
              />
            ) : (
              <div className="deck-cover deck-cover-fallback" aria-hidden>
                <span>{track.title.slice(0, 1)}</span>
              </div>
            )}
            <div className={`deck-reel${playing ? ' is-spinning' : ''}`} />
            <div className={`deck-reel deck-reel-b${playing ? ' is-spinning' : ''}`} />
          </div>

          <div className="deck-meta">
            <p className="deck-label">Now playing</p>
            <h2 className="deck-title">{track.title}</h2>
            <p className="deck-artist">{track.artist}</p>
            <p className="deck-index">
              Track {index + 1} / {PLAYLIST.length}
            </p>

            <div className="deck-progress">
              <span>{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={Math.max(duration, 1)}
                step={0.1}
                value={Math.min(currentTime, duration || 0)}
                aria-label="Seek"
                onChange={(e) => seek(Number(e.target.value))}
              />
              <span>{formatTime(duration)}</span>
            </div>
            {error && <p className="deck-error">{error}</p>}
          </div>
        </div>

        <div className="deck-transport" role="group" aria-label="Cassette controls">
          <button type="button" className="deck-btn" onClick={prev} aria-label="Previous track">
            <svg className="deck-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6v12h2V6H6zm3.5 6 8.5 6V6l-8.5 6z" />
            </svg>
            <span className="deck-btn-label">Prev</span>
          </button>
          <button type="button" className="deck-btn deck-btn-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? (
              <svg className="deck-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 6h3.5v12H7V6zm6.5 0H17v12h-3.5V6z" />
              </svg>
            ) : (
              <svg className="deck-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5L8 5.5z" />
              </svg>
            )}
            <span className="deck-btn-label">{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button type="button" className="deck-btn" onClick={next} aria-label="Next track">
            <svg className="deck-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 6v12h2V6h-2zM6 18l8.5-6L6 6v12z" />
            </svg>
            <span className="deck-btn-label">Next</span>
          </button>
          <button
            type="button"
            className={`deck-btn deck-btn-fast${rate > 1 ? ' is-active' : ''}`}
            aria-label="Fast forward"
            onClick={() => skipAhead(10)}
            onPointerDown={() => fastForward(true)}
            onPointerUp={() => fastForward(false)}
            onPointerLeave={() => fastForward(false)}
            onPointerCancel={() => fastForward(false)}
          >
            <svg className="deck-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 18l7.5-6L4 6v12zm8 0 7.5-6L12 6v12z" />
            </svg>
            <span className="deck-btn-label">Fast</span>
          </button>
        </div>
      </div>
    </div>
  )
}
