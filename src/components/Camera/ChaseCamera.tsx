import { useRef } from 'react'
import { Vector3 } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import type { RapierRigidBody } from '@react-three/rapier'

export default function ChaseCamera({ target, wide }: { target: React.RefObject<RapierRigidBody>; wide: boolean }) {
  const { camera } = useThree()
  const focus = useRef(new Vector3())
  const desired = useRef(new Vector3())
  useFrame((_, dt) => {
    const body = target.current
    if (!body) return
    const position = body.translation()
    const rotation = body.rotation()
    const yaw = 2 * Math.atan2(rotation.y, rotation.w)
    const distance = wide ? 10 : 7
    const height = wide ? 5.5 : 4.1
    desired.current.set(position.x + Math.sin(yaw) * distance, position.y + height, position.z + Math.cos(yaw) * distance)
    focus.current.set(position.x - Math.sin(yaw) * 1.5, position.y + 0.8, position.z - Math.cos(yaw) * 1.5)
    const smooth = 1 - Math.exp(-Math.min(dt, 0.05) * 4.5)
    camera.position.lerp(desired.current, smooth)
    camera.lookAt(focus.current)
  })
  return null
}
