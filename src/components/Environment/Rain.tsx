import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { RapierRigidBody } from '@react-three/rapier'
import { InstancedMesh, Object3D } from 'three'

export default function Rain({ target, enabled, count = 420 }: { target: React.RefObject<RapierRigidBody>; enabled: boolean; count?: number }) {
  const rain = useRef<InstancedMesh>(null)
  const particles = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: ((i * 73) % 211) / 10 - 10.5,
    y: ((i * 47) % 131) / 10 + 1,
    z: ((i * 97) % 211) / 10 - 10.5,
    speed: 13 + (i % 11) * 0.7,
  })), [count])
  const dummy = useMemo(() => new Object3D(), [])

  useFrame((_, dt) => {
    const mesh = rain.current
    const body = target.current
    if (!mesh || !body) return
    const pos = body.translation()
    mesh.position.set(pos.x, pos.y, pos.z)
    mesh.visible = enabled
    if (!enabled) return
    particles.forEach((particle, i) => {
      particle.y -= particle.speed * Math.min(dt, 0.05)
      if (particle.y < -1.2) {
        particle.y = 14 + (i % 8)
        particle.x = ((i * 61) % 211) / 10 - 10.5
        particle.z = ((i * 89) % 211) / 10 - 10.5
      }
      dummy.position.set(particle.x, particle.y, particle.z)
      dummy.rotation.set(0, 0, -0.12)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh ref={rain} args={[undefined, undefined, count]} frustumCulled={false}>
    <boxGeometry args={[0.012, 0.34, 0.012]} />
    <meshBasicMaterial color="#c4d8df" transparent opacity={0.48} depthWrite={false} />
  </instancedMesh>
}
