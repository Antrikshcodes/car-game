import { memo, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Sky } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import City from '../components/Environment/City'
import SportsCar from '../components/Car/SportsCar'
import ChaseCamera from '../components/Camera/ChaseCamera'
import type { CameraMode } from '../components/Camera/cameraConfig'
import Rain from '../components/Environment/Rain'
import { ACESFilmicToneMapping, PCFSoftShadowMap, SRGBColorSpace } from 'three'
import { graphicsConfig, type GraphicsLevel } from '../game/config/graphicsConfig'
import type { DriveInput } from '../game/controls/useDriveInput'
import type { VehicleTelemetry } from '../game/telemetry'

type Props = { input: React.MutableRefObject<DriveInput>; paused: boolean; cameraMode: CameraMode; recenterToken: number; resetToken: number; onTelemetry: (telemetry: VehicleTelemetry) => void; onReady: () => void; quality: GraphicsLevel; rainy: boolean }

function World({ input, paused, cameraMode, recenterToken, resetToken, onTelemetry, onReady, quality, rainy }: Props) {
  const body = useRef<RapierRigidBody>(null)
  const steering = useRef(0)
  const graphics = graphicsConfig[quality]
  const skyColor = rainy ? '#778991' : '#a9c2ce'
  return <>
    <color attach="background" args={[skyColor]} />
    <fog attach="fog" args={[skyColor, rainy ? 62 : 88, rainy ? 142 : 185]} />
    <hemisphereLight args={[rainy ? '#b5c9d1' : '#e2eff5', '#54564c', rainy ? 0.72 : 0.95]} />
    <ambientLight intensity={rainy ? 0.38 : 0.5} />
    <directionalLight position={[-35, 55, 18]} intensity={rainy ? 1.05 : 2.45} color={rainy ? '#d0dce0' : '#fff0d2'} castShadow={graphics.shadows} shadow-mapSize={[graphics.shadowMapSize, graphics.shadowMapSize]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-bias={-0.00012} shadow-radius={4} />
    <Sky sunPosition={[-35, 35, -65]} turbidity={rainy ? 13 : 7.2} rayleigh={rainy ? 0.85 : 1.12} mieCoefficient={rainy ? 0.012 : 0.004} mieDirectionalG={0.78} />
    {quality === 'high' && <Environment key={String(rainy)} background={false} resolution={128} frames={1}>
      <Sky sunPosition={[-35, 35, -65]} turbidity={rainy ? 13 : 7.2} rayleigh={rainy ? 0.85 : 1.12} mieCoefficient={rainy ? 0.012 : 0.004} mieDirectionalG={0.78} />
    </Environment>}
    <Physics gravity={[0, -9.81, 0]} timeStep={1 / 60} interpolate colliders={false} numSolverIterations={8} numAdditionalFrictionIterations={2} paused={paused}>
      <City wet={rainy} vegetation={graphics.vegetation} />
      <SportsCar input={input} paused={paused} resetToken={resetToken} onTelemetry={onTelemetry} onReady={onReady} bodyRef={body} steeringRef={steering} />
      <ChaseCamera target={body} mode={cameraMode} recenterToken={recenterToken} steering={steering} />
    </Physics>
    {graphics.shadows && quality === 'high' && <ContactShadows position={[0, 0.04, 0]} opacity={0.22} scale={18} blur={2.4} far={7} resolution={256} />}
    <Rain target={body} enabled={rainy} count={graphics.rainCount} />
  </>
}

function MainScene(props: Props) {
  const graphics = graphicsConfig[props.quality]
  return <Canvas shadows={graphics.shadows} dpr={graphics.dpr} camera={{ position: [0, 5, 10], fov: 62, near: 0.1, far: 220 }} gl={{ antialias: props.quality !== 'low', powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, toneMappingExposure: props.rainy ? 0.84 : 0.98 }} onCreated={({ gl }) => { gl.shadowMap.type = PCFSoftShadowMap; gl.outputColorSpace = SRGBColorSpace }} style={{ position: 'absolute', inset: 0 }}>
    <World {...props} />
  </Canvas>
}

export default memo(MainScene)
