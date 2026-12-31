import { useRef } from 'react'
import { Vector3 } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import type { RapierRigidBody } from '@react-three/rapier'

export default function ChaseCamera({ target, wide }: { target: React.RefObject<RapierRigidBody>; wide: boolean }) {
  const { camera } = useThree()
  const focus = useRef(new Vector3())
  const desired = useRef(new Vector3())
  const previousSpeed = useRef(0)
  const longitudinalLag = useRef(0)
  useFrame((_, dt) => {
    const body = target.current
    if (!body) return
    const position = body.translation()
    const rotation = body.rotation()
    const yaw = 2 * Math.atan2(rotation.y, rotation.w)
    const velocity = body.linvel()
    const speed = Math.hypot(velocity.x, velocity.z)
    const acceleration = (speed - previousSpeed.current) / Math.max(dt, 1 / 120)
    previousSpeed.current = speed
    const lagTarget = Math.max(-0.28, Math.min(0.4, acceleration * 0.025))
    longitudinalLag.current += (lagTarget - longitudinalLag.current) * (1 - Math.exp(-dt * 2.5))
    const distance = (wide ? 10 : 7) + longitudinalLag.current
    const height = wide ? 5.5 : 4.1
    desired.current.set(position.x + Math.sin(yaw) * distance, position.y + height, position.z + Math.cos(yaw) * distance)
    focus.current.set(position.x - Math.sin(yaw) * 1.5, position.y + 0.8, position.z - Math.cos(yaw) * 1.5)
    const smooth = 1 - Math.exp(-Math.min(dt, 0.05) * 4.5)
    camera.position.lerp(desired.current, smooth)
    camera.lookAt(focus.current)
  })
  return null
}
