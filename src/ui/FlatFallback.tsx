import { PLAYLIST } from '../config/playlist'
import { SITE } from '../config/site'
import { useAudio } from '../store/useAudio'
import { SeoCrawl } from './SeoCrawl'

/** Accessible 2D portfolio when WebGL is unavailable or ?fallback=1. */
export function FlatFallback() {
  const index = useAudio((s) => s.index)
  const playing = useAudio((s) => s.playing)
  const toggle = useAudio((s) => s.toggle)
  const next = useAudio((s) => s.next)
  const prev = useAudio((s) => s.prev)
  const track = PLAYLIST[index] ?? PLAYLIST[0]

  return (
    <div className="flat">
      <header className="flat-hero">
        <p className="flat-kicker">{SITE.title}</p>
        <p className="flat-name">{SITE.name}</p>
        <p>{SITE.tagline}</p>
      </header>

      <SeoCrawl mode="visible" />

      <section className="flat-section" aria-labelledby="flat-resume">
        <h2 id="flat-resume">Resume</h2>
        <p>Open the full resume as a PDF.</p>
        <a className="flat-link" href={SITE.resumeUrl} target="_blank" rel="noreferrer">
          View resume PDF
        </a>
      </section>

      <section className="flat-section" aria-labelledby="flat-music">
        <h2 id="flat-music">Cassette</h2>
        <p className="flat-track">
          {track.title} <span>- {track.artist}</span>
        </p>
        <div className="flat-transport" role="group" aria-label="Music controls">
          <button type="button" onClick={prev}>
            Prev
          </button>
          <button type="button" onClick={toggle}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={next}>
            Next
          </button>
        </div>
      </section>

      <section className="flat-section" aria-labelledby="flat-projects">
        <h2 id="flat-projects">All projects</h2>
        <ul className="flat-projects">
          {SITE.projects.map((project) => (
            <li key={project.id}>
              {project.url ? (
                <a href={project.url} target="_blank" rel="noreferrer">
                  {project.name}
                </a>
              ) : (
                <span className="project-title">{project.name}</span>
              )}
              <p>
                {project.year} · {project.stack}
              </p>
              <p>{project.blurb.replace(/\u2014/g, '-')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flat-section" aria-labelledby="flat-contact">
        <h2 id="flat-contact">Contact</h2>
        <p>
          <a className="flat-link" href={SITE.contact.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          {' · '}
          <a className="flat-link" href={SITE.contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          {' · '}
          <a className="flat-link" href={`mailto:${SITE.contact.email}`}>
            {SITE.contact.email}
          </a>
          {' · '}
          <a className="flat-link" href={SITE.contact.x} target="_blank" rel="noreferrer">
            X
          </a>
          {' · '}
          <a className="flat-link" href={SITE.contact.website} target="_blank" rel="noreferrer">
            {SITE.domain}
          </a>
        </p>
      </section>
    </div>
  )
}
