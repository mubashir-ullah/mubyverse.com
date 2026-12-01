import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { SITE } from '../../config/site'
import { Hotspot } from './Hotspot'

/** Texture for the sheet on the desk. The readable version arrives later. */
function usePaperTexture(variant: 'front' | 'back') {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 420
    canvas.height = 594
    const g = canvas.getContext('2d')!
    g.fillStyle = variant === 'front' ? '#e8e1cb' : '#e2dac2'
    g.fillRect(0, 0, 420, 594)
    g.fillStyle = '#2e2b22'
    g.font = '500 44px "EB Garamond", Georgia, serif'
    g.fillText(variant === 'front' ? SITE.name : 'Resume', 40, 78)
    g.fillRect(40, 98, 340, 2)
    g.fillStyle = '#8d8672'
    // Abstract lines only, so the sheet never claims any experience.
    for (let y = 134; y < 540; y += 22) {
      if ((y - 134) % 110 === 88) continue
      const wide = variant === 'front' ? 250 + ((y * 37) % 90) : 220 + ((y * 19) % 70)
      g.fillRect(40, y, (y - 134) % 110 === 0 ? 120 : wide, (y - 134) % 110 === 0 ? 9 : 5)
    }
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [variant])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

export function Resume(props: { position: [number, number, number] }) {
  const front = usePaperTexture('front')
  const back = usePaperTexture('back')
  return (
    <group position={props.position} rotation={[0, 0.16, 0]}>
      <Hotspot
        id="resume"
        label="Resume"
        hitSize={[0.34, 0.12, 0.4]}
        hitCenter={[0.02, 0.04, 0.01]}
        glowSize={[0.32, 0.36]}
        glowOffset={[0.02, 0.003, 0.01]}
      >
        {/* Second sheet peeks underneath */}
        <mesh rotation={[-Math.PI / 2, 0, 0.08]} position={[0.035, 0.0015, 0.02]} receiveShadow>
          <planeGeometry args={[0.21, 0.297]} />
          <meshStandardMaterial map={back} roughness={0.95} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
          <planeGeometry args={[0.21, 0.297]} />
          <meshStandardMaterial map={front} roughness={0.95} />
        </mesh>
      </Hotspot>
    </group>
  )
}
