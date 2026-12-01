export function Lights({ shadowSize, enabled }: { shadowSize: number; enabled: boolean }) {
  return (
    <>
      <hemisphereLight args={['#e6ddc4', '#3c4a28', enabled ? 1.25 : 1.45]} />
      {/* Low evening sun from the left and slightly behind the opening camera. */}
      <directionalLight
        position={[-6, 4.2, 3.5]}
        intensity={enabled ? 2.3 : 2.0}
        color="#ffe2b0"
        castShadow={enabled}
        shadow-mapSize={enabled ? [shadowSize, shadowSize] : [256, 256]}
        shadow-camera-left={-1.8}
        shadow-camera-right={1.8}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.8}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.015}
      />
      {/* Soft fill so the front of the desk holds detail after the arc. */}
      <directionalLight position={[3, 2.5, -5]} intensity={0.45} color="#cfd4c4" />
    </>
  )
}
