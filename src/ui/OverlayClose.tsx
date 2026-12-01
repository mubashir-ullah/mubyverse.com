import { useStore } from '../store/useStore'

/** Top-corner × to leave a full-screen prop overlay. */
export function OverlayClose({ className = '' }: { className?: string }) {
  const transitioning = useStore((s) => s.transitioning)
  const returnToIdle = useStore((s) => s.returnToIdle)

  return (
    <button
      type="button"
      className={`overlay-close${className ? ` ${className}` : ''}`}
      aria-label="Close"
      disabled={transitioning}
      onClick={() => returnToIdle()}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6.4 6.4 12 12m0 0 5.6 5.6M12 12l5.6-5.6M12 12 6.4 17.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </button>
  )
}
