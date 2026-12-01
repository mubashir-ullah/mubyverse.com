import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from 'three'
import { isFocusStage, useStore } from '../store/useStore'
import { focusShot, poseAt, wideShot, type Pose } from './shots'

/** Dev only: ?cam=px,py,pz,tx,ty,tz,fov pins the camera to inspect the scene. */
function debugPose(): Pose | null {
  if (!import.meta.env.DEV) return null
  const v = new URLSearchParams(location.search).get('cam')?.split(',').map(Number)
  if (v?.length !== 7 || v.some(Number.isNaN)) return null
  const [px, py, pz, tx, ty, tz, fov] = v
  return { px, py, pz, tx, ty, tz, fov }
}

function dampPose(current: Pose, target: Pose, lambda: number, dt: number) {
  const k = 1 - Math.exp(-lambda * dt)
  current.px += (target.px - current.px) * k
  current.py += (target.py - current.py) * k
  current.pz += (target.pz - current.pz) * k
  current.tx += (target.tx - current.tx) * k
  current.ty += (target.ty - current.ty) * k
  current.tz += (target.tz - current.tz) * k
  current.fov += (target.fov - current.fov) * k
}

function targetForStage(stage: ReturnType<typeof useStore.getState>['stage'], progress: number, aspect: number): Pose {
  if (stage === 'loading' || stage === 'wide') return wideShot(aspect)
  if (isFocusStage(stage)) return focusShot(stage, aspect)
  return poseAt(progress, aspect)
}

/**
 * The only code that moves the camera. Scroll progress and stage pick a
 * target pose; this component damps toward it each frame.
 */
export function CameraRig() {
  const size = useThree((s) => s.size)
  const pose = useRef<Pose | null>(null)
  const stage = useStore((s) => s.stage)
  const scrollProgress = useStore((s) => s.scrollProgress)
  const transitioning = useStore((s) => s.transitioning)

  useFrame(({ camera }, dt) => {
    const aspect = size.width / Math.max(size.height, 1)
    const pinned = debugPose()
    const target = pinned ?? targetForStage(stage, scrollProgress, aspect)

    // Slower damp while docking to a prop so the move reads as intentional.
    const lambda = pinned ? 18 : transitioning || isFocusStage(stage) ? 3.2 : 7

    if (!pose.current) pose.current = { ...target }
    else dampPose(pose.current, target, lambda, dt)

    const p = pose.current
    camera.position.set(p.px, p.py, p.pz)
    camera.lookAt(p.tx, p.ty, p.tz)
    const cam = camera as PerspectiveCamera
    if (Math.abs(cam.fov - p.fov) > 0.01) {
      cam.fov = p.fov
      cam.updateProjectionMatrix()
    }
  })

  return null
}
