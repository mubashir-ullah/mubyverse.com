import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Euler, Group, Mesh, Object3D, Quaternion, Vector3 } from 'three'
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js'
import { CUBE_CENTER_LIFT } from '../props/RubiksCube'
import { useIdle } from './useIdle'

const offset = new Quaternion()
const euler = new Euler()

function findBone(root: Object3D, name: string) {
  let hit: Object3D | undefined
  root.traverse((o) => {
    if (!hit && o.name === name) hit = o
  })
  return hit
}

/** Extra local rotation on top of the bind pose. */
function bend(root: Object3D, name: string, x: number, y = 0, z = 0) {
  const bone = findBone(root, name)
  if (!bone) return
  bone.quaternion.multiply(offset.setFromEuler(euler.set(x, y, z)))
}

/**
 * Avaturn exports a standing pose. Fold it onto the stool: hips near seat
 * height, thighs forward, shins down, forearms toward the desk.
 */
function seatStandingAvatar(root: Object3D) {
  const hips = findBone(root, 'Hips')
  if (!hips || hips.position.y < 0.8) return false
  hips.position.y = 0.48
  bend(root, 'LeftUpLeg', Math.PI / 2)
  bend(root, 'RightUpLeg', Math.PI / 2)
  bend(root, 'LeftLeg', -2.4)
  bend(root, 'RightLeg', -2.4)
  bend(root, 'LeftFoot', 0.4)
  bend(root, 'RightFoot', 0.4)
  bend(root, 'Spine', 0.08)
  bend(root, 'LeftArm', 0.9, 0.4, 0.6)
  bend(root, 'LeftForeArm', 0.55, 0, 1.55)
  bend(root, 'RightArm', 1.1, -0.65, -0.4)
  bend(root, 'RightForeArm', 1.15, 0, -1.85)
  return true
}

const palm = new Vector3()
const palmOther = new Vector3()

/** Keep a held prop centred in the gap between the two hands. */
function useBetweenHands(scene: Object3D, hold: RefObject<Group | null> | undefined) {
  const left = useMemo(() => findBone(scene, 'LeftHand'), [scene])
  const right = useMemo(() => findBone(scene, 'RightHand'), [scene])

  useFrame(() => {
    const target = hold?.current
    if (!target || !left || !right) return
    left.getWorldPosition(palm)
    right.getWorldPosition(palmOther)
    palm.add(palmOther).multiplyScalar(0.5)
    // Sit the cube a little above the wrist midpoint, still locked between the hands.
    target.position.set(palm.x, palm.y + 0.025, palm.z)
  })
}

/** Your rigged, seated avatar. See public/models/README.md for conventions. */
export function AvatarModel({
  url,
  reducedMotion,
  hold,
}: {
  url: string
  reducedMotion: boolean
  /** World-space group kept between the hands. */
  hold?: RefObject<Group | null>
}) {
  const root = useRef<Group>(null)
  const gltf = useGLTF(url)
  const seated = useMemo(() => {
    const copy = cloneSkeleton(gltf.scene)
    const posed = seatStandingAvatar(copy)
    copy.traverse((o) => {
      if ((o as Mesh).isMesh) {
        o.castShadow = o.receiveShadow = true
        o.frustumCulled = false
      }
    })
    return { copy, posed }
  }, [gltf.scene])
  const scene = seated.copy
  const { actions, names } = useAnimations(gltf.animations, root)
  // A standing idle would undo the seated pose. Keep the fold, and breathe in code.
  const idleName = seated.posed ? undefined : names.find((n) => /idle/i.test(n))

  const bones = useMemo(() => {
    const find = (re: RegExp) => {
      let hit: Object3D | undefined
      scene.traverse((o) => {
        if (!hit && (o as Object3D & { isBone?: boolean }).isBone && re.test(o.name)) hit = o
      })
      return hit && { bone: hit, rest: hit.quaternion.clone() }
    }
    return { spine: find(/spine/i), head: find(/head(?!.*(top|end))/i), foot: find(/right_?foot|foot[._]?r$/i) }
  }, [scene])

  useEffect(() => {
    const action = idleName ? actions[idleName] : undefined
    if (!action) return
    action.reset().play()
    action.timeScale = reducedMotion ? 0.25 : 1
    return () => {
      action.stop()
    }
  }, [actions, idleName, reducedMotion])

  useBetweenHands(scene, hold)

  useIdle(reducedMotion, ({ breath, headYaw, headPitch, tap }) => {
    if (idleName) return
    const nudge = (b: (typeof bones)['spine'], x: number, y = 0) => {
      if (b) b.bone.quaternion.copy(b.rest).multiply(offset.setFromEuler(euler.set(x, y, 0)))
    }
    nudge(bones.spine, breath * 0.012)
    nudge(bones.head, headPitch, headYaw)
    nudge(bones.foot, -tap * 0.25)
  })

  return (
    <group ref={root} position={[-0.2, 0, 0.04]} rotation={[0, Math.PI, 0]}>
      <primitive object={scene} />
    </group>
  )
}
