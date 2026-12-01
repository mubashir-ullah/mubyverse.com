import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PLAYLIST } from '../config/playlist'
import { SITE } from '../config/site'
import { playUiClick } from '../lib/uiClick'
import { useAudio } from '../store/useAudio'
import { useOs, type OsApp } from '../store/useOs'
import { useStore } from '../store/useStore'
import { OverlayClose } from './OverlayClose'

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function openCassetteDeck() {
  useStore.getState().returnToIdle()
  window.setTimeout(() => useStore.getState().openFocus('recorder'), 950)
}

type DesktopItem = {
  id: OsApp
  name: string
}

const DESKTOP: DesktopItem[] = [
  { id: 'projects', name: 'projects/' },
  { id: 'about', name: 'about.txt' },
  { id: 'contact', name: 'contact.sh' },
  { id: 'terminal', name: 'terminal' },
  { id: 'music', name: 'music.wav' },
  { id: 'resume', name: 'resume.pdf' },
]

function DesktopIcon({ id }: { id: OsApp }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }
  if (id === 'projects') {
    return (
      <svg {...common}>
        <path d="M4 8h6l2 2h8v10H4z" />
        <path d="M4 8V6a1 1 0 0 1 1-1h5l2 2" />
      </svg>
    )
  }
  if (id === 'about') {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3.25" />
        <path d="M5.5 19.5c1.6-3.2 4-4.8 6.5-4.8s4.9 1.6 6.5 4.8" />
      </svg>
    )
  }
  if (id === 'contact') {
    return (
      <svg {...common}>
        <rect x="3.5" y="6" width="17" height="12" rx="1.5" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    )
  }
  if (id === 'terminal') {
    return (
      <svg {...common}>
        <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" />
        <path d="m7.5 9.5 3 2.5-3 2.5M12.5 14.5h4" />
      </svg>
    )
  }
  if (id === 'music') {
    return (
      <svg {...common}>
        <path d="M9 18V6l10-2v12" />
        <circle cx="7" cy="18" r="2.25" />
        <circle cx="17" cy="16" r="2.25" />
      </svg>
    )
  }
  if (id === 'resume') {
    return (
      <svg {...common}>
        <path d="M7 3.5h7l4 4V20.5H7z" />
        <path d="M14 3.5V8h4.5M9.5 12h5M9.5 15.5h5M9.5 8.5H12" />
      </svg>
    )
  }
  return null
}

const WINDOW_TITLE: Record<OsApp, string> = {
  home: 'Home',
  projects: 'projects/',
  about: 'about.txt',
  contact: 'contact.sh',
  terminal: 'terminal',
  music: 'music.wav',
  resume: 'resume.pdf',
}

function BootScreen({ onDone }: { onDone: () => void }) {
  const [lines, setLines] = useState<string[]>([])
  const done = useRef(false)

  useEffect(() => {
    const script = [
      'MubyOS v1.0',
      'Checking memory ............ ok',
      'Mounting desk:/ ............. ok',
      'Loading phosphor display .... ok',
      `User: ${SITE.name.toLowerCase()}`,
      'Ready.',
    ]
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setLines(script.slice(0, i))
      if (i >= script.length) {
        window.clearInterval(id)
        window.setTimeout(() => {
          if (!done.current) {
            done.current = true
            onDone()
          }
        }, 420)
      }
    }, 280)
    return () => window.clearInterval(id)
  }, [onDone])

  return (
    <div className="crt-boot" aria-live="polite">
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <span className="crt-cursor" aria-hidden>
        _
      </span>
    </div>
  )
}

function ProjectsView() {
  return (
    <div className="crt-body">
      <p className="crt-lead">Selected work</p>
      <ul className="crt-list">
        {SITE.projects.map((project) => (
          <li key={project.id}>
            {project.url ? (
              <a href={project.url} target="_blank" rel="noreferrer">
                {project.name}
              </a>
            ) : (
              <span className="project-title">{project.name}</span>
            )}
            <span>
              {project.year} · {project.stack}
            </span>
            <p>{project.blurb}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AboutView() {
  return (
    <div className="crt-body">
      <p className="crt-lead">{SITE.name}</p>
      <p>{SITE.intro}</p>
      <p className="crt-sub">Skills</p>
      <p className="crt-chips">{SITE.skills.join(' · ')}</p>
    </div>
  )
}

function ContactView() {
  const { email, github, linkedin, website, socials } = SITE.contact
  return (
    <div className="crt-body">
      <p className="crt-lead">Contact</p>
      <ul className="crt-links">
        <li>
          <a href={`mailto:${email}`}>{email}</a>
        </li>
        <li>
          <a href={website} target="_blank" rel="noreferrer">
            {SITE.domain}
          </a>
        </li>
        <li>
          <a href={github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </li>
        <li>
          <a href={linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </li>
        {socials.map((social) => (
          <li key={social.name}>
            <a href={social.url} target="_blank" rel="noreferrer">
              {social.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MusicView() {
  const index = useAudio((s) => s.index)
  const playing = useAudio((s) => s.playing)
  const currentTime = useAudio((s) => s.currentTime)
  const duration = useAudio((s) => s.duration)
  const toggle = useAudio((s) => s.toggle)
  const next = useAudio((s) => s.next)
  const prev = useAudio((s) => s.prev)
  const seek = useAudio((s) => s.seek)
  const track = PLAYLIST[index] ?? PLAYLIST[0]
  const progress = duration > 0 ? currentTime / duration : 0

  return (
    <div className="crt-body">
      <p className="crt-lead">music.wav</p>
      <p className="crt-music-now">
        {track.title}
        <span> — {track.artist}</span>
      </p>
      <p className="crt-music-meta">
        Same tape deck as the cassette on the desk · {formatTime(currentTime)} / {formatTime(duration)}
      </p>
      <div
        className="crt-music-seek"
        role="slider"
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.floor(duration) || 0}
        aria-valuenow={Math.floor(currentTime)}
        tabIndex={0}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const t = ((e.clientX - rect.left) / rect.width) * (duration || 0)
          seek(t)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') seek(currentTime + 5)
          if (e.key === 'ArrowLeft') seek(currentTime - 5)
        }}
      >
        <span style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="crt-actions">
        <button type="button" onClick={prev}>
          Prev
        </button>
        <button type="button" onClick={toggle}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={next}>
          Next
        </button>
        <button type="button" onClick={openCassetteDeck}>
          Open cassette
        </button>
      </div>
    </div>
  )
}

/** Compact taskbar deck — same playlist / transport as the Sony cassette. */
function MiniPlayer() {
  const index = useAudio((s) => s.index)
  const playing = useAudio((s) => s.playing)
  const currentTime = useAudio((s) => s.currentTime)
  const duration = useAudio((s) => s.duration)
  const toggle = useAudio((s) => s.toggle)
  const next = useAudio((s) => s.next)
  const prev = useAudio((s) => s.prev)
  const track = PLAYLIST[index] ?? PLAYLIST[0]
  const progress = duration > 0 ? currentTime / duration : 0

  return (
    <div className="crt-mini-player" aria-label="Music player">
      <div className="crt-mini-progress" aria-hidden>
        <span style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="crt-mini-body">
        <button type="button" className="crt-mini-title" onClick={() => useOs.getState().openApp('music')} title="Open music.wav">
          <span className={playing ? 'is-playing' : undefined}>{playing ? '♪' : '♩'}</span>
          {track.title}
        </button>
        <div className="crt-mini-controls">
          <button type="button" onClick={prev} aria-label="Previous track">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M14.5 6.5 8 12l6.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" />
            </svg>
          </button>
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M8 6h3v12H8zm5 0h3v12h-3z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M9 6.5v11L18 12z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button type="button" onClick={next} aria-label="Next track">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M9.5 6.5 16 12l-6.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" />
            </svg>
          </button>
          <button type="button" className="crt-mini-tape" onClick={openCassetteDeck} aria-label="Open cassette deck" title="Cassette">
            <svg viewBox="0 0 24 24" aria-hidden>
              <rect x="3" y="7" width="18" height="11" rx="0" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="8.5" cy="12.5" r="2" fill="none" stroke="currentColor" strokeWidth="1.75" />
              <circle cx="15.5" cy="12.5" r="2" fill="none" stroke="currentColor" strokeWidth="1.75" />
              <path d="M10.5 9.5h3" stroke="currentColor" strokeWidth="1.75" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

function ResumeView() {
  return (
    <div className="crt-body">
      <p className="crt-lead">resume.pdf</p>
      <p>Open the full resume document.</p>
      <div className="crt-actions">
        <a className="crt-button-link" href={SITE.resumeUrl} target="_blank" rel="noreferrer">
          Open PDF
        </a>
        <a className="crt-button-link" href={SITE.resumeUrl} download="Mubashir_Ullah_Resume.pdf">
          Download
        </a>
      </div>
    </div>
  )
}

function TerminalView() {
  const lines = useOs((s) => s.terminalLines)
  const pushTerminal = useOs((s) => s.pushTerminal)
  const openApp = useOs((s) => s.openApp)
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [lines])

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    pushTerminal(`> ${raw}`)
    if (!cmd || cmd === 'help') {
      pushTerminal('Commands: help, ls, about, projects, contact, music, resume, clear, exit')
      return
    }
    if (cmd === 'ls') {
      pushTerminal(DESKTOP.map((d) => d.name).join('  '))
      return
    }
    if (cmd === 'clear') {
      useOs.setState({ terminalLines: [] })
      return
    }
    if (cmd === 'exit') {
      useOs.getState().closeApp()
      return
    }
    if (cmd === 'about' || cmd === 'projects' || cmd === 'contact' || cmd === 'music' || cmd === 'resume') {
      openApp(cmd)
      return
    }
    if (cmd === 'whoami') {
      pushTerminal(SITE.name.toLowerCase())
      return
    }
    pushTerminal(`Command not found: ${cmd}`)
  }

  return (
    <div className="crt-body crt-terminal">
      <div className="crt-terminal-log">
        {lines.map((line, i) => (
          <p key={`${i}-${line}`}>{line}</p>
        ))}
        <div ref={endRef} />
      </div>
      <form
        className="crt-terminal-form"
        onSubmit={(e) => {
          e.preventDefault()
          run(input)
          setInput('')
        }}
      >
        <label className="sr-only" htmlFor="crt-cmd">
          Terminal command
        </label>
        <span aria-hidden>&gt;</span>
        <input
          id="crt-cmd"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </form>
    </div>
  )
}

function AppWindow({ app }: { app: OsApp }) {
  const closeApp = useOs((s) => s.closeApp)

  let body: ReactNode = null
  if (app === 'projects') body = <ProjectsView />
  else if (app === 'about') body = <AboutView />
  else if (app === 'contact') body = <ContactView />
  else if (app === 'terminal') body = <TerminalView />
  else if (app === 'music') body = <MusicView />
  else if (app === 'resume') body = <ResumeView />
  else body = <AboutView />

  return (
    <section className="crt-window" aria-label={WINDOW_TITLE[app]}>
      <header className="crt-window-bar">
        <span>{WINDOW_TITLE[app]}</span>
        <button type="button" className="crt-window-close" onClick={closeApp} aria-label="Close window">
          ×
        </button>
      </header>
      {body}
    </section>
  )
}

function Desktop() {
  const openApp = useOs((s) => s.openApp)
  const app = useOs((s) => s.app)

  return (
    <div className="crt-desktop">
      <img
        className="crt-wallpaper"
        src={`${import.meta.env.BASE_URL}csa-logo.png`}
        alt=""
        aria-hidden
        draggable={false}
      />
      <div className="crt-icons" role="list">
        {DESKTOP.map((item) => (
          <button key={item.id} type="button" className="crt-icon" role="listitem" onClick={() => openApp(item.id)}>
            <span className="crt-icon-mark" aria-hidden>
              <DesktopIcon id={item.id} />
            </span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>
      {app && <AppWindow app={app} />}
    </div>
  )
}

/** Interactive Still-OS panel — mounts on the 3D CRT glass. */
export function StillOsPanel() {
  const screenRef = useRef<HTMLDivElement>(null)
  const transitioning = useStore((s) => s.transitioning)
  const returnToIdle = useStore((s) => s.returnToIdle)
  const booted = useOs((s) => s.booted)
  const setBooted = useOs((s) => s.setBooted)
  const [clock, setClock] = useState('--:--')

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setClock(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const root = screenRef.current
    if (!root) return
    const onPointerDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest(
        'button, a[href], [role="slider"], .crt-icon, .crt-music-seek',
      ) as HTMLElement | null
      if (!el || (el instanceof HTMLButtonElement && el.disabled)) return
      playUiClick(el.classList.contains('crt-icon') ? 'hard' : 'soft')
    }
    root.addEventListener('pointerdown', onPointerDown)
    return () => root.removeEventListener('pointerdown', onPointerDown)
  }, [booted])

  return (
    <div ref={screenRef} className="crt-screen" role="dialog" aria-label="CSA computer">
      <div className="crt-menubar">
        <img
          className="crt-brand-logo"
          src={`${import.meta.env.BASE_URL}csa-logo.png`}
          alt="CSA"
          width={28}
          height={28}
          draggable={false}
        />
        <span>{SITE.domain}</span>
        <span>{clock}</span>
      </div>
      <div className="crt-viewport">{!booted ? <BootScreen onDone={() => setBooted(true)} /> : <Desktop />}</div>
      <div className="crt-taskbar">
        <div className="crt-taskbar-apps">
          <button type="button" onClick={() => useOs.getState().openApp('terminal')}>
            Terminal
          </button>
          <button type="button" onClick={() => useOs.getState().openApp('projects')}>
            Projects
          </button>
          <button type="button" onClick={() => returnToIdle()} disabled={transitioning}>
            Eject
          </button>
        </div>
        <MiniPlayer />
      </div>
    </div>
  )
}

/** 2D chrome only — × sits outside the WebGL canvas while the OS runs in-CRT. */
export function ComputerOs() {
  const stage = useStore((s) => s.stage)
  const transitioning = useStore((s) => s.transitioning)
  const reset = useOs((s) => s.reset)
  const handleEscape = useOs((s) => s.handleEscape)
  const open = stage === 'computer'

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (handleEscape()) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, handleEscape])

  if (!open) return null

  return (
    <div className={`computer-os-chrome${transitioning ? ' is-busy' : ''}`}>
      <OverlayClose />
    </div>
  )
}
