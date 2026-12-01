import { lazy, Suspense, useEffect, useMemo } from 'react'
import { useScrollStory } from './camera/useScrollStory'
import { canUseWebGL } from './lib/quality'
import { useKeyboardStory } from './lib/useKeyboardStory'
import { useStore } from './store/useStore'
import { ComputerOs } from './ui/ComputerOs'
import { CubeOverlay } from './ui/CubeOverlay'
import { FlatFallback } from './ui/FlatFallback'
import { Loader } from './ui/Loader'
import { ModeChrome } from './ui/ModeChrome'
import { PortraitBubble } from './ui/PortraitBubble'
import { PropNav } from './ui/PropNav'
import { RecorderOverlay } from './ui/RecorderOverlay'
import { ResumeOverlay } from './ui/ResumeOverlay'
import { SeoCrawl } from './ui/SeoCrawl'
import { SoundBar } from './ui/SoundBar'
import { TitleOverlay } from './ui/TitleOverlay'

const Experience = lazy(() => import('./scene/Experience'))

export default function App() {
  const webgl = useMemo(canUseWebGL, [])
  const setReady = useStore((s) => s.setReady)

  useScrollStory()
  useKeyboardStory()

  useEffect(() => {
    if (!webgl) setReady()
  }, [webgl, setReady])

  if (!webgl) {
    return (
      <main className="is-flat">
        <SoundBar />
        <FlatFallback />
        <Loader />
      </main>
    )
  }

  return (
    <main>
      <SeoCrawl mode="sr-only" />
      <Suspense fallback={null}>
        <Experience />
      </Suspense>
      <SoundBar />
      <TitleOverlay />
      <PropNav />
      <PortraitBubble />
      <ComputerOs />
      <ResumeOverlay />
      <RecorderOverlay />
      <CubeOverlay />
      <ModeChrome />
      <Loader />
    </main>
  )
}
