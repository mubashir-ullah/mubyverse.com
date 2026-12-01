import { useEffect, useState } from 'react'
import { SITE } from '../config/site'
import { useStore } from '../store/useStore'
import { OverlayClose } from './OverlayClose'

/**
 * Full-screen PDF resume when the desk papers are focused.
 * Expects public/Mubashir_Ullah_Resume.pdf — shows a short placeholder until the file exists.
 */
export function ResumeOverlay() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const open = stage === 'resume'
  const [hasPdf, setHasPdf] = useState<boolean | null>(null)

  useEffect(() => {
    let live = true
    void fetch(SITE.resumeUrl, { method: 'HEAD' })
      .then((res) => {
        if (!live) return
        const type = res.headers.get('content-type') ?? ''
        setHasPdf(res.ok && type.includes('pdf'))
      })
      .catch(() => {
        if (live) setHasPdf(false)
      })
    return () => {
      live = false
    }
  }, [])

  return (
    <div
      className={`resume-overlay${open ? ' is-open' : ''}${transitioning && open ? ' is-busy' : ''}`}
      aria-hidden={!open}
      inert={!open}
    >
      <OverlayClose />
      <div className="resume-sheet">
        {hasPdf ? (
          <iframe className="resume-frame" src={`${SITE.resumeUrl}#view=FitH`} title={`${SITE.name} resume`} />
        ) : (
          <div className="resume-missing">
            <h2>{SITE.name}</h2>
            <p>
              Add your resume PDF as <code>public/Mubashir_Ullah_Resume.pdf</code> and it will open here
              full-screen.
            </p>
          </div>
        )}
      </div>
      {hasPdf && (
        <a className="resume-download" href={SITE.resumeUrl} download="Mubashir_Ullah_Resume.pdf">
          Download PDF
        </a>
      )}
    </div>
  )
}
