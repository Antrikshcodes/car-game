import { useEffect, useRef } from 'react'
import { Group, Mesh, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CuboidCollider, RigidBody, useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier'
import type { DynamicRayCastVehicleController } from '@dimforge/rapier3d-compat'
import type { DriveInput } from '../../game/controls/useDriveInput'
import type { VehicleTelemetry } from '../../game/telemetry'
import { vehicleConfig as tune } from '../../game/config/vehicleConfig'

type Props = { input: React.MutableRefObject<DriveInput>; paused: boolean; resetToken: number; onTelemetry: (telemetry: VehicleTelemetry) => void; onReady: () => void; bodyRef: React.RefObject<RapierRigidBody>; steeringRef: React.MutableRefObject<number> }
type ControllerRef = React.MutableRefObject<DynamicRayCastVehicleController | null>
const paint = '#b93832'

function BrakeLight({ x, braking }: { x: number; braking: React.MutableRefObject<boolean> }) {
  const material = useRef<MeshStandardMaterial>(null)
  useFrame(() => {
    if (material.current) material.current.emissiveIntensity = braking.current ? 2.2 : 0.42
  })
  return <mesh position={[x, 0.02, 2.14]}>
    <boxGeometry args={[0.42, 0.15, 0.12]} />
    <meshStandardMaterial ref={material} color="#df4336" emissive="#c51d13" emissiveIntensity={0.42} />
  </mesh>
}

function Wheel({ index, x, z, front, controller, steering }: { index: number; x: number; z: number; front: boolean; controller: ControllerRef; steering: React.MutableRefObject<number> }) {
  const wheel = useRef<Group>(null)
  useFrame(() => {
    const node = wheel.current
    const vehicle = controller.current
    if (!node || !vehicle) return
    const suspension = vehicle.wheelSuspensionLength(index) ?? tune.wheel.restLength
    node.position.y = tune.body.suspensionVisualBase - suspension
    node.rotation.y = front ? steering.current : 0
    node.rotation.x = -(vehicle.wheelRotation(index) ?? 0)
  })
  return <group ref={wheel} position={[x, tune.body.suspensionVisualBase - tune.wheel.restLength, z]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[tune.wheel.radius, tune.wheel.radius, 0.2, 20]} />
      <meshStandardMaterial color="#17191a" roughness={0.82} />
    </mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.19, 0.19, 0.207, 16]} />
      <meshStandardMaterial color="#a9afb0" metalness={0.85} roughness={0.25} />
    </mesh>
    <mesh rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.145, 0.012, 6, 16]} />
      <meshStandardMaterial color="#d6d8d5" metalness={0.82} roughness={0.28} />
    </mesh>
    <mesh position={[0.105, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.135, 0.135, 0.012, 24]} /><meshStandardMaterial color="#353a3a" metalness={0.72} roughness={0.32} /></mesh>
    <mesh position={[0.108, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.19, 0.19, 0.012, 24]} /><meshStandardMaterial color="#8e9694" metalness={0.84} roughness={0.28} /></mesh>
    <mesh position={[0.116, 0, 0]}><boxGeometry args={[0.025, 0.28, 0.07]} /><meshStandardMaterial color="#a72d27" metalness={0.42} roughness={0.38} /></mesh>
    {[0, 1, 2, 3, 4].map(spoke => {
      const angle = spoke * Math.PI * 2 / 5
      return <mesh key={spoke} position={[0.114, Math.sin(angle) * 0.1, Math.cos(angle) * 0.1]} rotation={[angle, 0, 0]}>
        <boxGeometry args={[0.035, 0.25, 0.045]} />
        <meshStandardMaterial color="#c6cdca" metalness={0.88} roughness={0.22} />
      </mesh>
    })}
  </group>
}

function DriftSmoke({ side, intensity }: { side: number; intensity: React.MutableRefObject<number> }) {
  const puff = useRef<Mesh>(null)
  const material = useRef<MeshStandardMaterial>(null)
  const phase = useRef(side * 0.73)
  useFrame((_, dt) => {
    const amount = intensity.current
    phase.current = (phase.current + dt * (0.7 + amount * 2.8)) % 1
    if (puff.current) {
      puff.current.visible = amount > 0.03
      const scale = 0.18 + phase.current * 0.65 * amount
      puff.current.scale.setScalar(scale)
      puff.current.position.y = -0.04 + phase.current * 0.48
      puff.current.position.x = side * 0.88 + Math.sin(phase.current * 5 + side) * 0.08
    }
    if (material.current) material.current.opacity = amount * (1 - phase.current) * 0.42
  })
  return <mesh ref={puff} position={[side * 0.88, 0, 1.28]} visible={false}>
    <sphereGeometry args={[1, 8, 6]} />
    <meshStandardMaterial ref={material} color="#c8c9c5" transparent opacity={0} depthWrite={false} roughness={1} />
  </mesh>
}

function SteeringWheel({ steering }: { steering: React.MutableRefObject<number> }) {
  const wheel = useRef<Group>(null)
  useFrame(() => {
    if (wheel.current) wheel.current.rotation.z = steering.current * 0.82
  })
  return <group ref={wheel} position={[-0.48, 0.53, -0.64]}>
    <mesh><torusGeometry args={[0.28, 0.035, 8, 24]} /><meshStandardMaterial color="#171b1b" metalness={0.24} roughness={0.56} /></mesh>
    <mesh><cylinderGeometry args={[0.065, 0.065, 0.09, 12]} /><meshStandardMaterial color="#b4a16e" metalness={0.5} roughness={0.44} /></mesh>
    {[0, 2.094, 4.188].map(angle => <mesh key={angle} rotation={[0, 0, angle]} position={[Math.cos(angle) * 0.125, Math.sin(angle) * 0.125, 0]}>
      <boxGeometry args={[0.2, 0.035, 0.045]} /><meshStandardMaterial color="#252a29" metalness={0.2} roughness={0.58} />
    </mesh>)}
  </group>
}

function CarModel({ controller, steering, braking, drift }: { controller: ControllerRef; steering: React.MutableRefObject<number>; braking: React.MutableRefObject<boolean>; drift: React.MutableRefObject<number> }) {
  const glass = '#20383e'
  return <group>
    <RoundedBox position={[0, -0.03, 0]} args={[1.9, 0.48, 4.25]} radius={0.17} smoothness={3} castShadow receiveShadow><meshPhysicalMaterial color={paint} metalness={0.72} roughness={0.2} clearcoat={1} clearcoatRoughness={0.13} /></RoundedBox>
    <RoundedBox position={[0, 0.29, -0.22]} args={[1.72, 0.28, 1.65]} radius={0.1} smoothness={3} castShadow><meshPhysicalMaterial color={paint} metalness={0.68} roughness={0.22} clearcoat={0.9} clearcoatRoughness={0.15} /></RoundedBox>
    <mesh position={[0, 0.55, -0.2]} castShadow><boxGeometry args={[1.5, 0.55, 1.48]} /><meshPhysicalMaterial color={glass} metalness={0.42} roughness={0.12} clearcoat={0.9} clearcoatRoughness={0.1} transparent opacity={0.88} /></mesh>
    <mesh position={[0, 0.56, -1.04]} rotation={[-0.22, 0, 0]}><planeGeometry args={[1.44, 0.53]} /><meshPhysicalMaterial color="#5d777c" metalness={0.28} roughness={0.16} clearcoat={1} transparent opacity={0.74} side={2} /></mesh>
    <mesh position={[0, 0.59, 0.78]} rotation={[0.2, 0, 0]}><boxGeometry args={[1.42, 0.48, 0.045]} /><meshPhysicalMaterial color={glass} metalness={0.3} roughness={0.16} clearcoat={0.85} transparent opacity={0.8} /></mesh>
    {[-0.43, 0.43].map(x => <mesh key={`sideglass-${x}`} position={[x * 1.62, 0.55, 0.04]}><boxGeometry args={[0.62, 0.36, 1.15]} /><meshPhysicalMaterial color="#27434a" metalness={0.3} roughness={0.17} clearcoat={0.8} transparent opacity={0.78} /></mesh>)}
    <mesh position={[0, 0.3, 1.35]}><boxGeometry args={[1.88, 0.18, 0.22]} /><meshStandardMaterial color="#79211f" metalness={0.45} roughness={0.28} /></mesh>
    <mesh position={[0, 0.01, -2.13]}><boxGeometry args={[1.55, 0.19, 0.12]} /><meshStandardMaterial color="#161b1c" metalness={0.2} roughness={0.5} /></mesh>
    {[-0.62, 0.62].map(x => <group key={`headlamp-${x}`} position={[x, 0.04, -2.18]}>
      <RoundedBox args={[0.43, 0.15, 0.07]} radius={0.055} smoothness={3}><meshPhysicalMaterial color="#dce7e8" emissive="#b9d4df" emissiveIntensity={0.38} metalness={0.35} roughness={0.16} clearcoat={1} /></RoundedBox>
      <mesh position={[0, -0.14, 0.01]}><boxGeometry args={[0.39, 0.045, 0.035]} /><meshStandardMaterial color="#24292a" metalness={0.25} roughness={0.4} /></mesh>
    </group>)}
    {[-0.24, -0.08, 0.08, 0.24].map(x => <mesh key={`grille-${x}`} position={[x, 0.035, -2.205]}><boxGeometry args={[0.025, 0.08, 0.026]} /><meshStandardMaterial color="#aab1ac" metalness={0.82} roughness={0.3} /></mesh>)}
    {[-1, 1].map(side => <group key={`skirt-${side}`}>
      <RoundedBox position={[side * 0.91, -0.23, 0.03]} args={[0.12, 0.16, 2.75]} radius={0.035} smoothness={2}><meshStandardMaterial color="#741e1c" metalness={0.48} roughness={0.3} /></RoundedBox>
      <mesh position={[side * 0.96, 0.26, -0.66]} rotation={[0, 0, side * 0.16]}><boxGeometry args={[0.36, 0.16, 0.28]} /><meshPhysicalMaterial color={paint} metalness={0.62} roughness={0.2} clearcoat={0.8} /></mesh>
    </group>)}
    <group>
      <mesh position={[0, 0.34, -0.86]} castShadow><boxGeometry args={[1.62, 0.22, 0.52]} /><meshStandardMaterial color="#252b2a" roughness={0.72} /></mesh>
      <mesh position={[0, 0.46, -0.96]}><boxGeometry args={[0.58, 0.08, 0.16]} /><meshStandardMaterial color="#121918" roughness={0.35} /></mesh>
      <mesh position={[0, 0.89, -1.18]}><boxGeometry args={[1.48, 0.64, 0.045]} /><meshStandardMaterial color="#789096" transparent opacity={0.19} metalness={0.12} roughness={0.2} /></mesh>
      {[-1, 1].map(side => <group key={`pillar-${side}`}>
        <mesh position={[side * 0.76, 0.75, -1.13]} rotation={[0, 0, side * -0.22]} castShadow><boxGeometry args={[0.105, 0.82, 0.14]} /><meshStandardMaterial color={paint} metalness={0.4} roughness={0.42} /></mesh>
        <mesh position={[side * 0.82, 0.67, -0.16]}><boxGeometry args={[0.045, 0.48, 1.18]} /><meshStandardMaterial color="#62777c" transparent opacity={0.13} roughness={0.22} /></mesh>
      </group>)}
      <SteeringWheel steering={steering} />
      <mesh position={[-0.48, 0.48, -0.79]}><boxGeometry args={[0.34, 0.12, 0.12]} /><meshStandardMaterial color="#344341" roughness={0.54} /></mesh>
      {[-0.56, -0.39, -0.22].map(x => <mesh key={x} position={[x, 0.53, -0.72]}><cylinderGeometry args={[0.055, 0.055, 0.018, 12]} /><meshStandardMaterial color="#d7c78f" emissive="#b09c63" emissiveIntensity={0.16} /></mesh>)}
    </group>
    {[-0.66, 0.66].map(x => <BrakeLight key={x} x={x} braking={braking} />)}
    {[-1, 1].map((side, sideIndex) => <group key={side}>
      <mesh position={[side * 1.04, 0.32, -0.72]}><boxGeometry args={[0.32, 0.16, 0.3]} /><meshStandardMaterial color={paint} metalness={0.5} /></mesh>
      <Wheel index={sideIndex} x={side * tune.wheel.connection.x} z={tune.wheel.connection.frontZ} front controller={controller} steering={steering} />
      <Wheel index={sideIndex + 2} x={side * tune.wheel.connection.x} z={tune.wheel.connection.rearZ} front={false} controller={controller} steering={steering} />
      <DriftSmoke side={side} intensity={drift} />
    </group>)}
    <mesh position={[-0.42, 0.48, 0.1]} castShadow><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#161a1c" roughness={0.9} /></mesh>
    <mesh position={[-0.42, 0.19, 0.1]}><capsuleGeometry args={[0.16, 0.36, 4, 8]} /><meshStandardMaterial color="#252a2b" roughness={0.85} /></mesh>
    <mesh position={[-0.42, 0.3, -0.3]} rotation={[0.05, 0, 0.2]}><torusGeometry args={[0.2, 0.025, 8, 18]} /><meshStandardMaterial color="#181b1b" metalness={0.2} /></mesh>
  </group>
}

export default function SportsCar({ input, paused, resetToken, onTelemetry, onReady, bodyRef, steeringRef }: Props) {
  const { world } = useRapier()
  const body = bodyRef
  const visual = useRef<Group>(null)
  const vehicle = useRef<DynamicRayCastVehicleController | null>(null)
  const steering = steeringRef
  const throttle = useRef(0)
  const brake = useRef(0)
  const braking = useRef(false)
  const drift = useRef(0)
  const speedClock = useRef(0)
  const collisionSerial = useRef(0)
  const lastReset = useRef(resetToken)

  useEffect(() => {
    if (!body.current) return
    const controller = world.createVehicleController(body.current)
    controller.indexUpAxis = 1
    controller.setIndexForwardAxis = 2
    for (const [index, side] of [-1, 1, -1, 1].entries()) {
      const front = index < 2
      controller.addWheel(
        { x: side * tune.wheel.connection.x, y: tune.wheel.connection.y, z: front ? tune.wheel.connection.frontZ : tune.wheel.connection.rearZ },
        { x: 0, y: -1, z: 0 },
        { x: -1, y: 0, z: 0 },
        tune.wheel.restLength,
        tune.wheel.radius,
      )
      controller.setWheelMaxSuspensionTravel(index, tune.wheel.maxTravel)
      controller.setWheelSuspensionStiffness(index, tune.wheel.suspensionStiffness)
      controller.setWheelSuspensionCompression(index, tune.wheel.compressionDamping)
      controller.setWheelSuspensionRelaxation(index, tune.wheel.relaxationDamping)
      controller.setWheelMaxSuspensionForce(index, tune.wheel.maxSuspensionForce)
      controller.setWheelFrictionSlip(index, tune.wheel.frictionSlip)
      controller.setWheelSideFrictionStiffness(index, tune.wheel.sideGrip)
    }
    vehicle.current = controller
    onReady()
    return () => {
      world.removeVehicleController(controller)
      if (vehicle.current === controller) vehicle.current = null
    }
  }, [body, onReady, world])

  useBeforePhysicsStep((stepWorld) => {
    const car = body.current
    const controller = vehicle.current
    if (!car || !controller || paused) return
    const dt = stepWorld.timestep
    const rotation = car.rotation()
    const yaw = 2 * Math.atan2(rotation.y, rotation.w)
    const velocity = car.linvel()
    const forwardSpeed = -Math.sin(yaw) * velocity.x - Math.cos(yaw) * velocity.z
    const controls = input.current
    const speed = Math.abs(forwardSpeed)
    const wantsReverse = controls.reverse && speed < 0.8
    const wantsForward = controls.forward && forwardSpeed > -0.8
    const requestedThrottle = wantsForward ? 1 : wantsReverse ? -1 : 0
    const response = requestedThrottle === 0 ? tune.engine.releaseResponse : tune.engine.accelerationResponse
    throttle.current += (requestedThrottle - throttle.current) * Math.min(1, response * dt)

    const isServiceBraking = (controls.reverse && forwardSpeed > 0.8) || (controls.forward && forwardSpeed < -0.8)
    const requestedBrake = Number(isServiceBraking)
    brake.current += (requestedBrake - brake.current) * Math.min(1, tune.brakes.response * dt)
    braking.current = brake.current > 0.08 || controls.handbrake

    const maxSpeed = controls.boost ? tune.engine.boostSpeed : tune.engine.maxSpeed
    const speedRatio = Math.min(1, speed / maxSpeed)
    const torqueCurve = speedRatio < 0.62 ? 1 : Math.max(0.08, 1 - (speedRatio - 0.62) * 2.4)
    const limiter = speed < maxSpeed || Math.sign(throttle.current) !== Math.sign(forwardSpeed || throttle.current) ? 1 : 0
    const engineForce = throttle.current * tune.engine.rearWheelForce * torqueCurve * limiter
    const targetSteer = Number(controls.left) - Number(controls.right)
    const highSpeedBlend = Math.min(1, speed / 44)
    const steerLimit = tune.steering.maxAngle + (tune.steering.highSpeedAngle - tune.steering.maxAngle) * highSpeedBlend
    const steerResponse = targetSteer === 0 ? tune.steering.returnResponse : tune.steering.response
    steering.current += (targetSteer * steerLimit - steering.current) * Math.min(1, steerResponse * dt)
    const handbrakeAmount = controls.handbrake ? 1 : 0
    const driftTarget = controls.handbrake && speed > tune.drift.smokeStartSpeed
      ? Math.min(1, (speed / 18) * (0.38 + Math.abs(targetSteer) * 0.62))
      : 0
    drift.current += (driftTarget - drift.current) * Math.min(1, dt * (driftTarget > drift.current ? 7 : 2.4))

    for (let index = 0; index < 4; index += 1) {
      const front = index < 2
      const rear = !front
      // Rapier's +Z wheel-forward axis and the car's -Z drive force are opposite;
      // preserve the visual/game steering sign so powered turns follow the front wheels.
      controller.setWheelSteering(index, front ? steering.current : 0)
      controller.setWheelEngineForce(index, rear ? -engineForce * 0.5 : 0)
      const serviceBrake = front ? tune.brakes.frontForce : tune.brakes.rearForce
      controller.setWheelBrake(index, brake.current * serviceBrake + (rear ? handbrakeAmount * tune.brakes.handbrakeForce : 0))
      const sideGrip = rear ? tune.wheel.sideGrip * (1 - drift.current * (1 - tune.drift.rearGrip)) : tune.wheel.sideGrip
      controller.setWheelSideFrictionStiffness(index, sideGrip)
    }
    controller.updateVehicle(dt)
    speedClock.current += dt
    if (speedClock.current >= 0.1) {
      const translation = car.translation()
      const gear = controls.reverse && forwardSpeed < 0.8 ? -1 : speed < 22 ? 1 : speed < 43 ? 2 : speed < 67 ? 3 : speed < 94 ? 4 : speed < 123 ? 5 : 6
      const gearBase = [0, 24, 45, 69, 96, 125, 158][Math.max(1, gear)]
      const gearRatio = Math.min(1, speed / gearBase)
      const rpm = gear === -1
        ? 900 + Math.min(1, speed / 28) * 4300
        : 900 + gearRatio * 5050 + Math.max(0, Math.abs(throttle.current)) * 650
      onTelemetry({
        speed: Math.abs(controller.currentVehicleSpeed()) * 3.6,
        rpm: Math.min(7000, rpm),
        gear,
        handbrake: controls.handbrake,
        boost: controls.boost,
        drifting: drift.current,
        braking: braking.current,
        x: translation.x,
        z: translation.z,
        yaw,
        collisionSerial: collisionSerial.current,
      })
      speedClock.current = 0
    }
  })

  useFrame(() => {
    const car = body.current
    if (!car || !visual.current) return
    if (resetToken !== lastReset.current) {
      lastReset.current = resetToken
      car.setTranslation({ x: -30, y: 0.8, z: 0 }, true)
      car.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true)
      car.setLinvel({ x: 0, y: 0, z: 0 }, true)
      car.setAngvel({ x: 0, y: 0, z: 0 }, true)
      throttle.current = 0
      brake.current = 0
      steering.current = 0
      drift.current = 0
    }
    if (paused) return
    const tiltTarget = -steering.current * Math.min(0.065, Math.abs(car.linvel().z + car.linvel().x) * 0.0014)
    visual.current.rotation.z += (tiltTarget - visual.current.rotation.z) * 0.12
  })

  return <RigidBody ref={body} colliders={false} position={[-30, 0.8, 0]} mass={tune.mass} linearDamping={tune.body.linearDamping} angularDamping={tune.body.angularDamping} friction={0.1} restitution={0.02} ccd onCollisionEnter={() => { collisionSerial.current += 1 }}>
    <CuboidCollider args={[0.91, 0.34, 2.08]} position={[0, 0.02, 0]} friction={0.15} restitution={0.02} />
    <group ref={visual}><CarModel controller={vehicle} steering={steering} braking={braking} drift={drift} /></group>
  </RigidBody>
}
