import { Canvas, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Group, Mesh, PerspectiveCamera, Raycaster, Vector2, Vector3, type Object3D } from 'three'
import {
  axisVector,
  cubieColors,
  FACE_COLORS,
  moveFromLayer,
  type Axis,
  type CubeState,
  type Layer,
  type Move,
} from '../lib/rubiks'

const CUBIE = 0.92
const STEP = 1
const TURN_MS = 150
const DESKTOP_DRAG_THRESHOLD = 10
const TOUCH_DRAG_THRESHOLD = 12
const DESKTOP_DRAG_SCALE = 68
const TOUCH_DRAG_SCALE = 46

function isCoarsePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
}

function isPhoneLayout(width = window.innerWidth, height = window.innerHeight) {
  if (typeof window === 'undefined') return false
  return isCoarsePointer() || width / Math.max(height, 1) < 0.85 || width <= 640
}

type CubieCoord = { x: Layer; y: Layer; z: Layer }

type DragLayer = {
  axis: Axis
  layer: Layer
  angle: number
  sense: Vector2
}

type StickerHit = {
  cubie: CubieCoord
  normal: Vector3
}

function faceRotation(nx: number, ny: number, nz: number): [number, number, number] {
  if (ny === 1) return [-Math.PI / 2, 0, 0]
  if (ny === -1) return [Math.PI / 2, 0, 0]
  if (nx === 1) return [0, Math.PI / 2, 0]
  if (nx === -1) return [0, -Math.PI / 2, 0]
  if (nz === -1) return [0, Math.PI, 0]
  return [0, 0, 0]
}

function CubieMesh({
  coord,
  state,
  groupRef,
}: {
  coord: CubieCoord
  state: CubeState
  groupRef: (obj: Group | null) => void
}) {
  const stickers = cubieColors(state, coord.x, coord.y, coord.z)
  const normals: [number, number, number][] = [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
    [-1, 0, 0],
    [0, 0, -1],
  ]

  return (
    <group
      ref={groupRef}
      position={[coord.x * STEP, coord.y * STEP, coord.z * STEP]}
      userData={{ cubie: coord }}
    >
      <mesh castShadow={false} receiveShadow={false} userData={{ cubie: coord }}>
        <boxGeometry args={[CUBIE, CUBIE, CUBIE]} />
        <meshStandardMaterial color="#161616" roughness={0.55} />
      </mesh>
      {stickers.map(({ face, color }) => {
        const n = normals[face]
        return (
          <mesh
            key={face}
            position={[n[0] * (CUBIE / 2 + 0.012), n[1] * (CUBIE / 2 + 0.012), n[2] * (CUBIE / 2 + 0.012)]}
            rotation={faceRotation(n[0], n[1], n[2])}
            userData={{ cubie: coord, normal: n, sticker: true }}
          >
            <planeGeometry args={[CUBIE * 0.84, CUBIE * 0.84]} />
            <meshStandardMaterial color={FACE_COLORS[color]} roughness={0.38} metalness={0.06} />
          </mesh>
        )
      })}
    </group>
  )
}

function snapLayer(v: number): Layer {
  if (v > 0.5) return 1
  if (v < -0.5) return -1
  return 0
}

function senseForAxis(
  axis: Axis,
  camera: { getWorldDirection: (v: Vector3) => Vector3; up: Vector3 },
  pivot: Group | null,
): Vector2 {
  const axisWorld = new Vector3(...axisVector(axis))
  if (pivot) axisWorld.applyQuaternion(pivot.quaternion)
  const view = new Vector3()
  camera.getWorldDirection(view)
  let t1 = new Vector3().crossVectors(axisWorld, view)
  if (t1.lengthSq() < 1e-6) t1 = new Vector3().crossVectors(axisWorld, camera.up)
  t1.normalize()
  const t2 = new Vector3().crossVectors(axisWorld, t1).normalize()
  const right = new Vector3().crossVectors(view, camera.up).normalize()
  const up = new Vector3().crossVectors(right, view).normalize()
  const s = new Vector2(t2.dot(right), -t2.dot(up))
  if (s.lengthSq() < 1e-6) return new Vector2(1, 0)
  return s.normalize()
}

function pickAxes(normal: Vector3): Axis[] {
  const out: Axis[] = []
  if (Math.abs(normal.x) < 0.5) out.push('x')
  if (Math.abs(normal.y) < 0.5) out.push('y')
  if (Math.abs(normal.z) < 0.5) out.push('z')
  return out
}

type PlayProps = {
  state: CubeState
  busy: boolean
  onTurn: (move: Move) => void
  onOrbitHint?: (orbiting: boolean) => void
}

function PlayScene({ state, busy, onTurn, onOrbitHint }: PlayProps) {
  const root = useRef<Group>(null)
  const spin = useRef<Group>(null)
  const pivot = useRef<Group>(null)
  const cubieRefs = useRef(new Map<string, Group>())
  const { camera, gl, size } = useThree()

  const coords = useMemo(() => {
    const list: CubieCoord[] = []
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue
          list.push({ x: x as Layer, y: y as Layer, z: z as Layer })
        }
      }
    }
    return list
  }, [])

  const pointer = useRef({
    down: false,
    x: 0,
    y: 0,
    mode: 'none' as 'none' | 'orbit' | 'layer' | 'arming',
    hit: null as StickerHit | null,
    layer: null as DragLayer | null,
    orbit: { yaw: 0.55, pitch: 0.35 },
    animating: false,
  })

  const setCubieRef = useCallback((key: string, obj: Group | null) => {
    if (obj) cubieRefs.current.set(key, obj)
    else cubieRefs.current.delete(key)
  }, [])

  const resetCubieTransforms = useCallback(() => {
    if (spin.current && root.current) {
      while (spin.current.children.length) root.current.attach(spin.current.children[0])
      spin.current.rotation.set(0, 0, 0)
    }
    for (const [key, g] of cubieRefs.current) {
      const [xs, ys, zs] = key.split(',').map(Number)
      g.position.set(xs * STEP, ys * STEP, zs * STEP)
      g.rotation.set(0, 0, 0)
    }
  }, [])

  useEffect(() => {
    resetCubieTransforms()
  }, [state, resetCubieTransforms])

  const raycast = useCallback(
    (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect()
      const ndc = new Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -(((clientY - rect.top) / rect.height) * 2 - 1),
      )
      const raycaster = new Raycaster()
      // Wider finger tolerance on phones — stickers are tiny in CSS pixels.
      raycaster.params.Mesh = { ...raycaster.params.Mesh, threshold: isCoarsePointer() ? 0.18 : 0 }
      raycaster.setFromCamera(ndc, camera)
      const stickers: Object3D[] = []
      const bodies: Object3D[] = []
      root.current?.traverse((o) => {
        if (!(o as Mesh).isMesh || !o.userData?.cubie) return
        if (o.userData.sticker) stickers.push(o)
        else bodies.push(o)
      })
      const stickerHit = raycaster.intersectObjects(stickers, false)[0]
      if (stickerHit?.object.userData?.cubie) {
        const n = stickerHit.object.userData.normal as [number, number, number]
        return {
          cubie: stickerHit.object.userData.cubie as CubieCoord,
          normal: new Vector3(n[0], n[1], n[2]),
        } satisfies StickerHit
      }

      // Missed a sticker — use the cubie body and the face most toward the camera.
      const bodyHit = raycaster.intersectObjects(bodies, false)[0]
      if (!bodyHit?.object.userData?.cubie) return null
      const cubie = bodyHit.object.userData.cubie as CubieCoord
      const view = new Vector3()
      camera.getWorldDirection(view)
      const candidates: [number, number, number][] = []
      if (cubie.y === 1) candidates.push([0, 1, 0])
      if (cubie.y === -1) candidates.push([0, -1, 0])
      if (cubie.x === 1) candidates.push([1, 0, 0])
      if (cubie.x === -1) candidates.push([-1, 0, 0])
      if (cubie.z === 1) candidates.push([0, 0, 1])
      if (cubie.z === -1) candidates.push([0, 0, -1])
      let best = candidates[0]
      let bestDot = -Infinity
      for (const n of candidates) {
        const world = new Vector3(...n)
        if (pivot.current) world.applyQuaternion(pivot.current.quaternion)
        const facing = -world.dot(view)
        if (facing > bestDot) {
          bestDot = facing
          best = n
        }
      }
      if (!best) return null
      return { cubie, normal: new Vector3(...best) } satisfies StickerHit
    },
    [camera, gl],
  )

  const gatherLayer = useCallback((axis: Axis, layer: Layer) => {
    const nodes: Group[] = []
    for (const [key, g] of cubieRefs.current) {
      const [x, y, z] = key.split(',').map(Number)
      const v = axis === 'x' ? x : axis === 'y' ? y : z
      if (v === layer) nodes.push(g)
    }
    return nodes
  }, [])

  const applySpinVisual = useCallback(
    (layer: DragLayer, angle: number) => {
      if (!spin.current || !root.current) return
      if (spin.current.children.length === 0) {
        for (const g of gatherLayer(layer.axis, layer.layer)) spin.current.attach(g)
      }
      spin.current.rotation.set(
        layer.axis === 'x' ? angle : 0,
        layer.axis === 'y' ? angle : 0,
        layer.axis === 'z' ? angle : 0,
      )
    },
    [gatherLayer],
  )

  const finishLayer = useCallback(
    (layer: DragLayer, angle: number) => {
      let quarters = Math.round(angle / (Math.PI / 2))
      if (quarters > 2) quarters -= 4
      if (quarters < -2) quarters += 4
      const target = quarters * (Math.PI / 2)
      const start = angle
      const t0 = performance.now()
      pointer.current.animating = true

      const tick = (now: number) => {
        const u = Math.min(1, (now - t0) / TURN_MS)
        const eased = 1 - (1 - u) ** 3
        applySpinVisual(layer, start + (target - start) * eased)
        if (u < 1) {
          requestAnimationFrame(tick)
          return
        }
        resetCubieTransforms()
        pointer.current.animating = false
        if (quarters === 0) return
        const sign = (quarters > 0 ? 1 : -1) as 1 | -1
        const base = moveFromLayer(layer.axis, layer.layer, sign)
        if (Math.abs(quarters) === 2) {
          onTurn(`${base.replace("'", '')}2` as Move)
        } else {
          onTurn(base)
        }
      }
      requestAnimationFrame(tick)
    },
    [applySpinVisual, onTurn, resetCubieTransforms],
  )

  useEffect(() => {
    if (pivot.current) {
      pivot.current.rotation.order = 'YXZ'
      pivot.current.rotation.y = pointer.current.orbit.yaw
      pivot.current.rotation.x = pointer.current.orbit.pitch
    }
  }, [])

  useEffect(() => {
    const cam = camera as PerspectiveCamera
    const phone = isPhoneLayout(size.width, size.height)
    if (phone) {
      // Phone: front-on orbit + smaller scale (below) keeps three faces readable.
      cam.position.set(0, 0.2, 9.2)
      cam.fov = 40
      pointer.current.orbit.yaw = 0.72
      pointer.current.orbit.pitch = 0.42
    } else {
      cam.position.set(4.8, 3.5, 5.6)
      cam.fov = 34
    }
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
    if (pivot.current) {
      pivot.current.rotation.y = pointer.current.orbit.yaw
      pivot.current.rotation.x = pointer.current.orbit.pitch
    }
  }, [camera, size.height, size.width])

  useEffect(() => {
    const el = gl.domElement
    const phone = isPhoneLayout(size.width, size.height)
    const threshold = phone ? TOUCH_DRAG_THRESHOLD : DESKTOP_DRAG_THRESHOLD
    const dragScale = phone ? TOUCH_DRAG_SCALE : DESKTOP_DRAG_SCALE
    const orbitGain = phone ? 0.014 : 0.01

    const onDown = (e: PointerEvent) => {
      if (busy || pointer.current.animating) return
      e.preventDefault()
      pointer.current.down = true
      pointer.current.x = e.clientX
      pointer.current.y = e.clientY
      pointer.current.layer = null
      const hit = raycast(e.clientX, e.clientY)
      pointer.current.hit = hit
      pointer.current.mode = hit ? 'arming' : 'orbit'
      onOrbitHint?.(pointer.current.mode === 'orbit')
      el.setPointerCapture(e.pointerId)
    }

    const onMove = (e: PointerEvent) => {
      if (!pointer.current.down || pointer.current.animating) return
      e.preventDefault()
      const dx = e.clientX - pointer.current.x
      const dy = e.clientY - pointer.current.y

      if (pointer.current.mode === 'orbit') {
        pointer.current.orbit.yaw += dx * orbitGain
        pointer.current.orbit.pitch = Math.max(-1.15, Math.min(1.15, pointer.current.orbit.pitch + dy * orbitGain))
        pointer.current.x = e.clientX
        pointer.current.y = e.clientY
        if (pivot.current) {
          pivot.current.rotation.y = pointer.current.orbit.yaw
          pivot.current.rotation.x = pointer.current.orbit.pitch
        }
        return
      }

      if (pointer.current.mode === 'arming') {
        if (Math.hypot(dx, dy) < threshold || !pointer.current.hit) return
        const hit = pointer.current.hit
        const drag = new Vector2(dx, dy)
        let best: DragLayer | null = null
        let bestDot = -1
        for (const axis of pickAxes(hit.normal)) {
          const sense = senseForAxis(axis, camera, pivot.current)
          const dot = Math.abs(drag.dot(sense))
          if (dot > bestDot) {
            bestDot = dot
            best = { axis, layer: snapLayer(hit.cubie[axis]), angle: 0, sense }
          }
        }
        if (!best) return
        pointer.current.mode = 'layer'
        pointer.current.layer = best
        pointer.current.x = e.clientX
        pointer.current.y = e.clientY
        onOrbitHint?.(false)
        return
      }

      if (pointer.current.mode === 'layer' && pointer.current.layer) {
        const layer = pointer.current.layer
        const drag = new Vector2(e.clientX - pointer.current.x, e.clientY - pointer.current.y)
        layer.angle = (drag.dot(layer.sense) / dragScale) * (Math.PI / 2)
        applySpinVisual(layer, layer.angle)
      }
    }

    const onUp = (e: PointerEvent) => {
      if (!pointer.current.down) return
      pointer.current.down = false
      onOrbitHint?.(false)
      try {
        el.releasePointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
      if (pointer.current.mode === 'layer' && pointer.current.layer) {
        finishLayer(pointer.current.layer, pointer.current.layer.angle)
      }
      pointer.current.mode = 'none'
      pointer.current.layer = null
      pointer.current.hit = null
    }

    el.addEventListener('pointerdown', onDown, { passive: false })
    el.addEventListener('pointermove', onMove, { passive: false })
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [applySpinVisual, busy, camera, finishLayer, gl, onOrbitHint, raycast, size.height, size.width])

  const phone = isPhoneLayout(size.width, size.height)

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 3]} intensity={1.2} />
      <directionalLight position={[-3, 2, -4]} intensity={0.4} />
      <group scale={phone ? 0.48 : 1} position={phone ? [0, 0.55, 0] : [0, 0, 0]}>
        <group ref={pivot}>
          <group ref={root}>
            {coords.map((c) => {
              const key = `${c.x},${c.y},${c.z}`
              return (
                <CubieMesh
                  key={key}
                  coord={c}
                  state={state}
                  groupRef={(obj) => setCubieRef(key, obj)}
                />
              )
            })}
            <group ref={spin} />
          </group>
        </group>
      </group>
    </>
  )
}

type Props = {
  state: CubeState
  busy?: boolean
  onTurn: (move: Move) => void
  onScramble?: () => void
}

/** Drag stickers to turn layers; drag empty space to orbit. */
export function CubePlay({ state, busy = false, onTurn, onScramble }: Props) {
  const phone = useMemo(() => isPhoneLayout(), [])
  const [hint, setHint] = useState(
    phone ? 'Swipe a face to turn · drag empty space to spin' : 'Drag a row or column to turn it',
  )

  return (
    <div className="cube-play" onDoubleClick={() => onScramble?.()}>
      <Canvas
        className="cube-play-canvas"
        dpr={[1, Math.min(1.75, typeof window !== 'undefined' ? window.devicePixelRatio : 1.5)]}
        camera={{ position: phone ? [0, 0.2, 9.2] : [4.8, 3.5, 5.6], fov: phone ? 40 : 34, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.domElement.style.touchAction = 'none'
        }}
      >
        <PlayScene
          state={state}
          busy={busy}
          onTurn={onTurn}
          onOrbitHint={(orbiting) =>
            setHint(
              orbiting
                ? 'Spinning the cube…'
                : phone
                  ? 'Swipe a face to turn · drag empty space to spin'
                  : 'Drag a row or column to turn it',
            )
          }
        />
      </Canvas>
      <p className="cube-play-hint">{hint}</p>
    </div>
  )
}
