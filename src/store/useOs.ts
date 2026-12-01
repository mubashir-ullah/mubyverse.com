import { create } from 'zustand'

export type OsApp = 'home' | 'projects' | 'about' | 'contact' | 'terminal' | 'music' | 'resume'

interface OsState {
  booted: boolean
  app: OsApp | null
  terminalLines: string[]
  setBooted: (booted: boolean) => void
  openApp: (app: OsApp) => void
  closeApp: () => void
  /** Returns true if a window was closed. */
  handleEscape: () => boolean
  pushTerminal: (line: string) => void
  reset: () => void
}

const WELCOME = [
  'MubyOS is ready.',
  'Type help for commands, or open a file from the desktop.',
]

export const useOs = create<OsState>((set, get) => ({
  booted: false,
  app: null,
  terminalLines: [...WELCOME],
  setBooted: (booted) => set({ booted }),
  openApp: (app) => set({ app }),
  closeApp: () => set({ app: null }),
  handleEscape: () => {
    if (get().app) {
      set({ app: null })
      return true
    }
    return false
  },
  pushTerminal: (line) => set((s) => ({ terminalLines: [...s.terminalLines.slice(-40), line] })),
  reset: () => set({ booted: false, app: null, terminalLines: [...WELCOME] }),
}))
