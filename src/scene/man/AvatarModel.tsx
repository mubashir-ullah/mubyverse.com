import { useEffect, useMemo, useRef } from 'react'
import { useAnimations, useGLTF } from '@react-three/drei'
import { Euler, Group, Mesh, Object3D, Quaternion } from 'three'
import { useIdle } from './useIdle'

const offset = new Quaternion()
const euler = new Euler()

/** Your rigged, seated avatar. See public/models/README.md for conventions. */
export function AvatarModel({ url, reducedMotion }: { url: string; reducedMotion: boolean }) {
  const root = useRef<Group>(null)
  const { scene, animations } = useGLTF(url)
  const { actions, names } = useAnimations(animations, root)
  const idleName = names.find((n) => /idle/i.test(n))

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
    scene.traverse((o) => {
      if ((o as Mesh).isMesh) {
        o.castShadow = o.receiveShadow = true
        o.frustumCulled = false
      }
    })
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
