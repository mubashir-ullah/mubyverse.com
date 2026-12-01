import { useEffect, useState } from 'react'
import { PLAYLIST } from '../config/playlist'
import { useAudio } from '../store/useAudio'

function SpeakerIcon({ level }: { level: 'mute' | 'low' | 'high' }) {
  return (
    <svg className="sound-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 10h3.2L12 6.2v11.6L7.2 14H4v-4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {level === 'low' && (
        <path d="M15.2 10.2a2.6 2.6 0 0 1 0 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
      {level === 'high' && (
        <path
          d="M15.2 9a4.2 4.2 0 0 1 0 6M17.8 6.8a7 7 0 0 1 0 10.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {level === 'mute' && (
        <path d="M16 10.2 20 14.2M20 10.2 16 14.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  )
}

/** Mini player + volume — shown once a track has started. */
export function SoundBar() {
  const index = useAudio((s) => s.index)
  const playing = useAudio((s) => s.playing)
  const volume = useAudio((s) => s.volume)
  const muted = useAudio((s) => s.muted)
  const toggle = useAudio((s) => s.toggle)
  const next = useAudio((s) => s.next)
  const prev = useAudio((s) => s.prev)
  const setVolume = useAudio((s) => s.setVolume)
  const toggleMute = useAudio((s) => s.toggleMute)
  const [visible, setVisible] = useState(false)
  const [coverFailed, setCoverFailed] = useState(false)

  const track = PLAYLIST[index] ?? PLAYLIST[0]

  useEffect(() => {
    if (playing) setVisible(true)
  }, [playing])

  useEffect(() => {
    setCoverFailed(false)
  }, [track.id])

  const silent = muted || volume === 0
  const level = silent ? 'mute' : volume < 0.45 ? 'low' : 'high'
  const shown = silent ? 0 : volume

  return (
    <div
      className={`sound-bar${visible ? ' is-ready' : ''}`}
      role="group"
      aria-label="Music player"
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="sound-now">
        <div className="sound-cover" aria-hidden>
          {!coverFailed ? (
            <img src={track.cover} alt="" onError={() => setCoverFailed(true)} />
          ) : (
            <span>{track.title.slice(0, 1)}</span>
          )}
        </div>
        <div className="sound-meta">
          <p className="sound-title">{track.title}</p>
          <p className="sound-artist">{track.artist}</p>
        </div>
        <div className="sound-transport" role="group" aria-label="Playback">
          <button type="button" className="sound-ctrl" onClick={prev} aria-label="Previous track">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6v12l-8-6 8-6zm-9 0v12H7V6h2z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="sound-ctrl sound-ctrl-play"
            onClick={toggle}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 6h3.5v12H7V6zm6.5 0H17v12h-3.5V6z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5L8 5.5z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button type="button" className="sound-ctrl" onClick={next} aria-label="Next track">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6v12l8-6-8-6zm9 0h2v12h-2V6z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      <div className="sound-volume" role="group" aria-label="Volume">
        <button
          type="button"
          className="sound-mute"
          aria-pressed={silent}
          aria-label={silent ? 'Unmute' : 'Mute'}
          onClick={toggleMute}
        >
          <SpeakerIcon level={level} />
        </button>
        <input
          className="sound-range"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={shown}
          aria-label="Volume"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shown * 100)}
          aria-valuetext={silent ? 'Muted' : `${Math.round(shown * 100)} percent`}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </div>
    </div>
  )
}
