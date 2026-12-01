import { Component, Suspense, useEffect, useState, type ReactNode } from 'react'
import { SITE } from '../../config/site'
import { Hotspot } from '../props/Hotspot'
import { RubiksCube } from '../props/RubiksCube'
import { AvatarModel } from './AvatarModel'
import { CUBE_HOLD, PlaceholderMan } from './PlaceholderMan'

const URL_ME = `${import.meta.env.BASE_URL}models/me.glb`

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn('me.glb could not be loaded; showing the placeholder.', error)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** Dev servers answer missing files with index.html, so check the content type too. */
async function modelExists() {
  try {
    const res = await fetch(URL_ME, { method: 'HEAD' })
    return res.ok && !res.headers.get('content-type')?.includes('text/html')
  } catch {
    return false
  }
}

export function Man({ reducedMotion }: { reducedMotion: boolean }) {
  const [hasModel, setHasModel] = useState<boolean | null>(null)

  useEffect(() => {
    let live = true
    void modelExists().then((v) => live && setHasModel(v))
    return () => {
      live = false
    }
  }, [])

  const heldCube = <RubiksCube />
  const placeholder = <PlaceholderMan reducedMotion={reducedMotion} held={heldCube} />

  const body =
    hasModel === false ? (
      placeholder
    ) : hasModel ? (
      <ModelBoundary fallback={placeholder}>
        <Suspense fallback={null}>
          <AvatarModel url={URL_ME} reducedMotion={reducedMotion} />
        </Suspense>
      </ModelBoundary>
    ) : null

  return (
    <>
      {/* Portrait hit stays on torso/head so the held cube remains easy to click. */}
      <Hotspot
        id="portrait"
        label={SITE.name}
        hitSize={[0.55, 1.15, 0.42]}
        hitCenter={[-0.2, 0.95, 0.1]}
        glowSize={[0.7, 0.55]}
        glowOffset={[-0.2, 0.01, 0.08]}
      >
        {body}
      </Hotspot>

      {/* If a custom avatar is used, float the cube at the hold pose until a hand bone is wired. */}
      {hasModel === true && (
        <RubiksCube position={CUBE_HOLD.position} rotation={CUBE_HOLD.rotation} />
      )}
    </>
  )
}
