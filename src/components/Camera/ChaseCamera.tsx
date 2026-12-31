import { useEffect, useRef } from 'react'
import { MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier, type RapierRigidBody } from '@react-three/rapier'
import { cameraConfig, cameraTuning, type CameraMode } from './cameraConfig'

type SteeringRef = React.MutableRefObject<number>
type Props = {
  target: React.RefObject<RapierRigidBody>
  mode: CameraMode
  recenterToken: number
  steering: SteeringRef
}

export default function ChaseCamera({ target, mode, recenterToken, steering }: Props) {
  const { camera, gl } = useThree()
  const { world, rapier } = useRapier()
  const focus = useRef(new Vector3())
  const desired = useRef(new Vector3())
  const direction = useRef(new Vector3())
  const up = useRef(new Vector3())
  const forward = useRef(new Vector3())
  const orientation = useRef(new Quaternion())
  const orbit = useRef({ yaw: 0, pitch: 0, dragging: false, x: 0, y: 0 })
  const previousSpeed = useRef(0)
  const accelerationLag = useRef(0)
  const obstructionDistance = useRef(Number.POSITIVE_INFINITY)
  const collisionClock = useRef(0)
  const previousRecenter = useRef(recenterToken)
  const initialized = useRef(false)
  const cfg = cameraConfig[mode]

  useEffect(() => {
    const canvas = gl.domElement
    const state = orbit.current
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || mode === 'cockpit') return
      state.dragging = true
      state.x = event.clientX
      state.y = event.clientY
      canvas.style.cursor = 'grabbing'
    }
    const onMove = (event: PointerEvent) => {
      if (!state.dragging) return
      const dx = event.clientX - state.x
      const dy = event.clientY - state.y
      state.x = event.clientX
      state.y = event.clientY
      state.yaw -= dx * cameraTuning.mouseSensitivity
      state.pitch = MathUtils.clamp(state.pitch + dy * cameraTuning.mouseSensitivity, cameraTuning.minPitch, cameraTuning.maxPitch)
      event.preventDefault()
    }
    const onUp = () => { state.dragging = false; canvas.style.cursor = '' }
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      canvas.style.cursor = ''
      state.dragging = false
    }
  }, [gl, mode])

  useEffect(() => {
    if (!initialized.current) { initialized.current = true; previousRecenter.current = recenterToken; return }
    if (previousRecenter.current !== recenterToken || mode === 'cockpit') {
      orbit.current.yaw = 0
      orbit.current.pitch = 0
      previousRecenter.current = recenterToken
    }
  }, [mode, recenterToken])

  useFrame((_, rawDt) => {
    const body = target.current
    if (!body) return
    const dt = Math.min(rawDt, 0.05)
    const position = body.translation()
    const rotation = body.rotation()
    orientation.current.set(rotation.x, rotation.y, rotation.z, rotation.w)
    forward.current.set(0, 0, -1).applyQuaternion(orientation.current)
    up.current.set(0, 1, 0).applyQuaternion(orientation.current)
    const velocity = body.linvel()
    const speed = Math.hypot(velocity.x, velocity.z)
    const acceleration = (speed - previousSpeed.current) / Math.max(dt, 1 / 120)
    previousSpeed.current = speed
    const speedRatio = MathUtils.clamp(speed / 56, 0, 1)
    const lagTarget = MathUtils.clamp(acceleration * cameraTuning.accelerationLag, -cameraTuning.maxAccelerationLag, cameraTuning.maxAccelerationLag)
    accelerationLag.current += (lagTarget - accelerationLag.current) * (1 - Math.exp(-dt * 3.5))
    const center = new Vector3(position.x, position.y, position.z)
    const desiredFocus = center.clone().addScaledVector(forward.current, mode === 'cockpit' ? 28 : 2.1).addScaledVector(up.current, mode === 'cockpit' ? 0.28 : 0.95)

    if (mode === 'cockpit') {
      desired.current.copy(center).add(new Vector3(0, cfg.height, -0.36).applyQuaternion(orientation.current))
      obstructionDistance.current = Number.POSITIVE_INFINITY
    } else {
      const distance = cfg.distance + speedRatio * cameraTuning.speedDistanceGain + accelerationLag.current
      const horizontalDistance = distance * Math.cos(orbit.current.pitch)
      const localOffset = new Vector3(
        Math.sin(orbit.current.yaw) * horizontalDistance,
        cfg.height + Math.sin(orbit.current.pitch) * distance,
        Math.cos(orbit.current.yaw) * horizontalDistance,
      ).applyQuaternion(orientation.current)
      desired.current.copy(center).add(localOffset)
      collisionClock.current += dt
      if (collisionClock.current >= cameraTuning.collisionUpdateInterval) {
        collisionClock.current = 0
        const origin = center.clone().addScaledVector(up.current, 0.78)
        direction.current.copy(desired.current).sub(origin)
        const desiredDistance = direction.current.length()
        direction.current.normalize()
        const ray = new rapier.Ray(origin, direction.current)
        const hit = world.castRay(ray, desiredDistance, true, undefined, undefined, undefined, body)
        obstructionDistance.current = hit ? Math.max(2.6, hit.timeOfImpact - cameraTuning.collisionPadding) : Number.POSITIVE_INFINITY
      }
      if (obstructionDistance.current < Number.POSITIVE_INFINITY) {
        const origin = center.clone().addScaledVector(up.current, 0.78)
        const distanceToObstacle = Math.min(obstructionDistance.current, desired.current.distanceTo(origin))
        desired.current.copy(origin).addScaledVector(direction.current, distanceToObstacle)
      }
    }

    if (!focus.current.lengthSq()) focus.current.copy(desiredFocus)
    const follow = 1 - Math.exp(-dt * cfg.followSpeed)
    const focusFollow = 1 - Math.exp(-dt * (cfg.followSpeed + 2))
    focus.current.lerp(desiredFocus, focusFollow)
    camera.position.lerp(desired.current, follow)
    if (camera instanceof PerspectiveCamera) {
      camera.fov += (cfg.fov + speedRatio * cameraTuning.speedFovGain - camera.fov) * (1 - Math.exp(-dt * 2.8))
      camera.updateProjectionMatrix()
    }
    camera.lookAt(focus.current)
    if (mode !== 'cockpit') camera.rotateZ(-steering.current * cameraTuning.cornerRoll)
  })
  return null
}
