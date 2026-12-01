import { create } from 'zustand'

export type FocusMode = 'computer' | 'resume' | 'recorder' | 'portrait' | 'cube'
export type Stage = 'loading' | 'wide' | 'intro' | 'idle' | FocusMode

const FOCUS_STAGES: readonly FocusMode[] = ['computer', 'resume', 'recorder', 'portrait', 'cube']

export function isFocusStage(stage: Stage): stage is FocusMode {
  return (FOCUS_STAGES as readonly string[]).includes(stage)
}

/** Desk props can open from the wide shot, during the scroll, or at the desk. */
export function canOpenProps(stage: Stage) {
  return stage === 'wide' || stage === 'intro' || stage === 'idle'
}

/** Camera dock duration — blocks re-clicks while moving. */
const TRANSITION_MS = 900

interface State {
  stage: Stage
  /** 0 = wide shot, 1 = face close-up. */
  scrollProgress: number
  hovered: FocusMode | null
  transitioning: boolean
  setReady: () => void
  enter: (opts?: { reducedMotion?: boolean }) => void
  setScrollProgress: (progress: number) => void
  setHovered: (id: FocusMode | null) => void
  openFocus: (id: FocusMode) => void
  returnToIdle: () => void
}

function stageForProgress(progress: number): Stage {
  return progress >= 1 ? 'idle' : 'intro'
}

let transitionTimer: ReturnType<typeof setTimeout> | null = null

function clearTransitionTimer() {
  if (transitionTimer) {
    clearTimeout(transitionTimer)
    transitionTimer = null
  }
}

function armTransition(set: (partial: Partial<State>) => void, ms = TRANSITION_MS) {
  clearTransitionTimer()
  set({ transitioning: true })
  transitionTimer = setTimeout(() => {
    transitionTimer = null
    set({ transitioning: false })
  }, ms)
}

export const useStore = create<State>((set, get) => ({
  stage: 'loading',
  scrollProgress: 0,
  hovered: null,
  transitioning: false,
  setReady: () =>
    set((s) => {
      if (s.stage !== 'loading') return s
      // Reduced motion skips the scroll journey and lands at the desk.
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return { stage: 'idle', scrollProgress: 1 }
      }
      return { stage: 'wide' }
    }),
  enter: (opts) => {
    if (get().stage !== 'wide') return
    if (opts?.reducedMotion) {
      set({ stage: 'idle', scrollProgress: 1 })
      return
    }
    set({ stage: 'intro', scrollProgress: 0 })
  },
  setScrollProgress: (progress) => {
    const stage = get().stage
    if (stage !== 'wide' && stage !== 'intro' && stage !== 'idle') return
    if (get().transitioning) return
    const next = Math.min(1, Math.max(0, progress))
    // First scroll leaves the opening wide shot and starts the camera story.
    if (stage === 'wide') {
      set({ scrollProgress: next, stage: next >= 1 ? 'idle' : 'intro' })
      return
    }
    set({ scrollProgress: next, stage: stageForProgress(next) })
  },
  setHovered: (id) => {
    const { stage, transitioning } = get()
    if (!canOpenProps(stage) || transitioning) {
      set({ hovered: null })
      return
    }
    set({ hovered: id })
  },
  openFocus: (id) => {
    const { stage, transitioning } = get()
    if (!canOpenProps(stage) || transitioning) return
    // Opening a prop parks at the desk so Esc returns to idle, not mid-scroll.
    set({ hovered: null, stage: id, scrollProgress: 1 })
    armTransition(set)
  },
  returnToIdle: () => {
    const { stage, transitioning } = get()
    if (!isFocusStage(stage) || transitioning) return
    set({ hovered: null, stage: 'idle', scrollProgress: 1 })
    armTransition(set)
  },
}))
