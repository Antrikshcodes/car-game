import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Sky } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import City from '../components/Environment/City'
import SportsCar from '../components/Car/SportsCar'
import ChaseCamera from '../components/Camera/ChaseCamera'
import type { CameraMode } from '../components/Camera/cameraConfig'
import type { DriveInput } from '../game/controls/useDriveInput'

type Props = { input: React.MutableRefObject<DriveInput>; paused: boolean; cameraMode: CameraMode; recenterToken: number; resetToken: number; onSpeed: (speed: number) => void }

function World({ input, paused, cameraMode, recenterToken, resetToken, onSpeed }: Props) {
  const body = useRef<RapierRigidBody>(null)
  const steering = useRef(0)
  return <>
    <color attach="background" args={['#a9c2ce']} />
    <fog attach="fog" args={['#a9c2ce', 82, 170]} />
    <ambientLight intensity={0.68} />
    <directionalLight position={[-35, 55, 18]} intensity={2.15} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-bias={-0.00018} />
    <Sky sunPosition={[-35, 35, -65]} turbidity={7} rayleigh={1.1} mieCoefficient={0.004} />
    <Physics gravity={[0, -9.81, 0]} timeStep={1 / 60} interpolate colliders={false} numSolverIterations={8} numAdditionalFrictionIterations={2} paused={paused}>
      <City />
      <SportsCar input={input} paused={paused} resetToken={resetToken} onSpeed={onSpeed} bodyRef={body} steeringRef={steering} />
      <ChaseCamera target={body} mode={cameraMode} recenterToken={recenterToken} steering={steering} />
    </Physics>
    <ContactShadows position={[0, 0.04, 0]} opacity={0.28} scale={18} blur={2.2} far={8} resolution={256} />
  </>
}

export default function MainScene(props: Props) {
  return <Canvas shadows dpr={[1, 1.65]} camera={{ position: [0, 5, 10], fov: 62, near: 0.1, far: 220 }} gl={{ antialias: true, powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0 }}>
    <World {...props} />
  </Canvas>
}
