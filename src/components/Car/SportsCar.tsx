import { useRef } from 'react'
import { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import type { DriveInput } from '../../game/controls/useDriveInput'

type Props = { input: React.MutableRefObject<DriveInput>; paused: boolean; resetToken: number; onSpeed: (speed: number) => void; bodyRef: React.RefObject<RapierRigidBody> }
const paint = '#b93832'

function Wheel({ x, z, front, speedRef, steering }: { x: number; z: number; front?: boolean; speedRef: React.MutableRefObject<number>; steering: React.MutableRefObject<number> }) {
  const wheel = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!wheel.current) return
    wheel.current.rotation.x -= speedRef.current * dt / 0.34
    wheel.current.rotation.y = front ? steering.current * 0.42 : 0
  })
  return <group ref={wheel} position={[x, -0.22, z]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.34, 0.34, 0.2, 20]} /><meshStandardMaterial color="#17191a" roughness={0.82} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.19, 0.19, 0.207, 16]} /><meshStandardMaterial color="#a9afb0" metalness={0.85} roughness={0.25} /></mesh>
  </group>
}

function CarModel({ speedRef, steering }: { speedRef: React.MutableRefObject<number>; steering: React.MutableRefObject<number> }) {
  const glass = '#172a30'
  return <group>
    <mesh position={[0, -0.03, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.48, 4.25]} /><meshStandardMaterial color={paint} metalness={0.68} roughness={0.27} /></mesh>
    <mesh position={[0, 0.29, -0.22]} castShadow><boxGeometry args={[1.72, 0.28, 1.65]} /><meshStandardMaterial color={paint} metalness={0.58} roughness={0.3} /></mesh>
    <mesh position={[0, 0.55, -0.2]} castShadow><boxGeometry args={[1.5, 0.55, 1.48]} /><meshStandardMaterial color={glass} metalness={0.38} roughness={0.2} transparent opacity={0.83} /></mesh>
    <mesh position={[0, 0.59, 0.78]} rotation={[0.2, 0, 0]}><boxGeometry args={[1.42, 0.48, 0.045]} /><meshStandardMaterial color={glass} metalness={0.3} roughness={0.2} transparent opacity={0.7} /></mesh>
    <mesh position={[0, 0.3, 1.35]}><boxGeometry args={[1.88, 0.18, 0.22]} /><meshStandardMaterial color="#8b2525" metalness={0.4} /></mesh>
    <mesh position={[0, 0.02, -2.1]}><boxGeometry args={[1.5, 0.18, 0.16]} /><meshStandardMaterial color="#e4ddc2" emissive="#e4ddc2" emissiveIntensity={0.65} /></mesh>
    {[-0.66, 0.66].map(x => <mesh key={x} position={[x, 0.02, 2.14]}><boxGeometry args={[0.42, 0.15, 0.12]} /><meshStandardMaterial color="#df4336" emissive="#c51d13" emissiveIntensity={0.75} /></mesh>)}
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 1.04, 0.32, -0.72]}><boxGeometry args={[0.32, 0.16, 0.3]} /><meshStandardMaterial color={paint} metalness={0.5} /></mesh>
      <Wheel x={side * 0.98} z={-1.35} front speedRef={speedRef} steering={steering} />
      <Wheel x={side * 0.98} z={1.35} speedRef={speedRef} steering={steering} />
    </group>)}
    {/* Driver silhouette, kept inside the cabin */}
    <mesh position={[-0.42, 0.48, 0.1]} castShadow><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#161a1c" roughness={0.9} /></mesh>
    <mesh position={[-0.42, 0.19, 0.1]}><capsuleGeometry args={[0.16, 0.36, 4, 8]} /><meshStandardMaterial color="#252a2b" roughness={0.85} /></mesh>
    <mesh position={[-0.42, 0.3, -0.3]} rotation={[0.05, 0, 0.2]}><torusGeometry args={[0.2, 0.025, 8, 18]} /><meshStandardMaterial color="#181b1b" metalness={0.2} /></mesh>
  </group>
}

export default function SportsCar({ input, paused, resetToken, onSpeed, bodyRef }: Props) {
  const body = bodyRef
  const visual = useRef<Group>(null)
  const speedRef = useRef(0)
  const steering = useRef(0)
  const lastReset = useRef(resetToken)
  const speedClock = useRef(0)
  useFrame((_, dt) => {
    const car = body.current
    if (!car) return
    if (resetToken !== lastReset.current) {
      lastReset.current = resetToken
      car.setTranslation({ x: 0, y: 0.8, z: 0 }, true)
      car.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true)
      car.setLinvel({ x: 0, y: 0, z: 0 }, true)
      car.setAngvel({ x: 0, y: 0, z: 0 }, true)
    }
    if (paused) return
    const safeDt = Math.min(dt, 1 / 30)
    const controls = input.current
    const velocity = car.linvel()
    const rotation = car.rotation()
    const yaw = 2 * Math.atan2(rotation.y, rotation.w)
    const forwardSpeed = -Math.sin(yaw) * velocity.x - Math.cos(yaw) * velocity.z
    const throttle = Number(controls.forward) - Number(controls.reverse)
    const engine = controls.boost ? 34000 : 18000
    const grip = controls.handbrake ? 0.998 : 0.996
    const lateral = velocity.x * Math.cos(yaw) - velocity.z * Math.sin(yaw)
    const lateralGrip = controls.handbrake ? 0.055 : 0.19
    car.setLinvel({
      x: velocity.x * grip - lateral * lateralGrip * Math.cos(yaw),
      y: velocity.y,
      z: velocity.z * grip + lateral * lateralGrip * Math.sin(yaw),
    }, true)
    car.applyImpulse({ x: -Math.sin(yaw) * throttle * engine * safeDt, y: 0, z: -Math.cos(yaw) * throttle * engine * safeDt }, true)
    const steerInput = Number(controls.left) - Number(controls.right)
    steering.current += (steerInput - steering.current) * Math.min(1, safeDt * 7)
    const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 5)
    const steerRate = steering.current * speedFactor * (controls.handbrake ? 1.2 : 0.76) * Math.sign(forwardSpeed || 1)
    car.setAngvel({ x: 0, y: steerRate, z: 0 }, true)
    if (visual.current) visual.current.rotation.z = Math.min(0.16, Math.abs(steering.current * forwardSpeed) * 0.009) * Math.sign(steering.current * forwardSpeed)
    speedRef.current = forwardSpeed
    speedClock.current += safeDt
    if (speedClock.current > 0.1) { onSpeed(Math.abs(forwardSpeed) * 3.6); speedClock.current = 0 }
  })
  return <RigidBody ref={body} colliders={false} position={[0, 0.8, 0]} mass={1250} linearDamping={0.2} angularDamping={3.6} friction={0.8} restitution={0.05} enabledRotations={[false, true, false]}>
    <CuboidCollider args={[0.95, 0.43, 2.12]} />
    <group ref={visual}><CarModel speedRef={speedRef} steering={steering} /></group>
  </RigidBody>
}
