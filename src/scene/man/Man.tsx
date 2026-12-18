import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Group } from 'three'
import { SITE } from '../../config/site'
import { Hotspot } from '../props/Hotspot'
import { RubiksCube, CUBE_CENTER_LIFT } from '../props/RubiksCube'
import { AvatarModel } from './AvatarModel'
import { PlaceholderMan } from './PlaceholderMan'

const URL_ME = `${import.meta.env.BASE_URL}models/model-5.glb`

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn('Avatar model could not be loaded; showing the placeholder.', error)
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
  const hold = useRef<Group>(null)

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
          <AvatarModel url={URL_ME} reducedMotion={reducedMotion} hold={hold} />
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

      {hasModel === true && (
        <group ref={hold}>
          <group rotation={[0.22, -0.3, 0.04]}>
            <RubiksCube position={[0, -CUBE_CENTER_LIFT, 0]} />
          </group>
        </group>
      )}
    </>
  )
}
