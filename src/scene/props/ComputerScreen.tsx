import { Html } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { StillOsPanel } from '../../ui/ComputerOs'
import { useOs } from '../../store/useOs'
import { useStore } from '../../store/useStore'

const W = 256
const H = 192

/** Physical CRT glass size (metres) — matches PlaneGeometry in Computer. */
const SCREEN_W = 0.33
const SCREEN_H = 0.245

/**
 * CSS pixel size of the OS panel. With distanceFactor={400}, 1px ≈ 1 world unit
 * before group scale, so scale = SCREEN_W / PX_W fits the glass exactly.
 */
const PX_W = 720
const PX_H = Math.round(PX_W * (SCREEN_H / SCREEN_W))

const LOGO_SIZE = 96

/** Logo is black-on-transparent; use alpha and tint it phosphor green. */
function tintedLogo(logo: HTMLImageElement, lit: boolean) {
  const off = document.createElement('canvas')
  off.width = LOGO_SIZE
  off.height = LOGO_SIZE
  const octx = off.getContext('2d')!
  octx.drawImage(logo, 0, 0, LOGO_SIZE, LOGO_SIZE)
  const data = octx.getImageData(0, 0, LOGO_SIZE, LOGO_SIZE)
  const px = data.data
  const r = lit ? 175 : 130
  const g = lit ? 240 : 195
  const b = lit ? 195 : 150
  const aMul = lit ? 0.82 : 0.55
  for (let i = 0; i < px.length; i += 4) {
    const srcA = px[i + 3] / 255
    if (srcA < 0.08) {
      px[i + 3] = 0
      continue
    }
    px[i] = r
    px[i + 1] = g
    px[i + 2] = b
    px[i + 3] = Math.round(srcA * aMul * 255)
  }
  octx.putImageData(data, 0, 0)
  return off
}

function drawIdle(ctx: CanvasRenderingContext2D, lit: boolean, logo: HTMLImageElement | null) {
  ctx.fillStyle = '#0a120e'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = lit ? 'rgba(70, 140, 95, 0.65)' : 'rgba(30, 55, 42, 0.4)'
  ctx.fillRect(0, 0, W, H)

  if (logo?.complete && logo.naturalWidth > 0) {
    const mark = tintedLogo(logo, lit)
    ctx.drawImage(mark, (W - LOGO_SIZE) / 2, (H - LOGO_SIZE) / 2 - 4)
    return
  }

  // Fallback until the mark loads
  ctx.fillStyle = lit ? 'rgba(170, 235, 190, 0.7)' : 'rgba(120, 180, 140, 0.35)'
  ctx.font = '500 18px "EB Garamond", Georgia, serif'
  ctx.fillText('CSA', 108, 100)
}

/**
 * CRT face: canvas glow while idle; interactive Still-OS HTML sits on the glass
 * when the camera docks (same idea as edh.dev — UI lives inside the monitor).
 */
export function ComputerScreen({ geometry }: { geometry: PlaneGeometry }) {
  const mesh = useRef<Mesh>(null)
  const stage = useStore((s) => s.stage)
  const interactive = stage === 'computer'
  const transitioning = useStore((s) => s.transitioning)
  const wasLit = useRef(false)
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    drawIdle(canvas.getContext('2d')!, false, null)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    return tex
  }, [])

  useEffect(() => () => texture.dispose(), [texture])

  useEffect(() => {
    const img = new Image()
    img.decoding = 'async'
    img.src = `${import.meta.env.BASE_URL}csa-logo.png`
    img.onload = () => setLogo(img)
  }, [])

  useEffect(() => {
    if (!logo) return
    const canvas = texture.image as HTMLCanvasElement
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const lit = wasLit.current || stage === 'idle' || stage === 'computer'
    drawIdle(ctx, lit && !interactive, logo)
    texture.needsUpdate = true
  }, [logo, texture, stage, interactive])

  useEffect(() => {
    if (!interactive) useOs.getState().reset()
  }, [interactive])

  useFrame((_, dt) => {
    const lit = stage === 'idle' || stage === 'computer'
    if (wasLit.current !== lit && !interactive) {
      const canvas = texture.image as HTMLCanvasElement
      const ctx = canvas.getContext('2d')
      if (ctx) {
        drawIdle(ctx, lit, logo)
        texture.needsUpdate = true
      }
      wasLit.current = lit
    }
    const mat = mesh.current?.material as MeshBasicMaterial | undefined
    if (!mat) return
    // Hide the standby texture while the real OS is on the glass.
    const goal = interactive ? 0 : lit ? 0.55 : 0.35
    mat.opacity += (goal - mat.opacity) * Math.min(1, dt * 8)
  })

  const htmlScale = SCREEN_W / PX_W

  return (
    <group position={[0, 0.315, 0.158]}>
      <mesh ref={mesh} geometry={geometry} raycast={() => null}>
        <meshBasicMaterial map={texture} toneMapped={false} transparent opacity={0.45} depthWrite={false} />
      </mesh>

      {interactive && (
        <Html
          transform
          distanceFactor={400}
          position={[0, 0, 0.004]}
          scale={[htmlScale, htmlScale, htmlScale]}
          style={{
            width: PX_W,
            height: PX_H,
            pointerEvents: transitioning ? 'none' : 'auto',
          }}
          zIndexRange={[40, 10]}
        >
          <div className="crt-html-root is-live" style={{ width: PX_W, height: PX_H }}>
            <StillOsPanel />
          </div>
        </Html>
      )}
    </group>
  )
}
