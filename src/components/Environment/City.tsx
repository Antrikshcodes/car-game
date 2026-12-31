import { CuboidCollider, RigidBody } from '@react-three/rapier'
import CityBlocks from './CityBlocks'
import RoadNetwork from './RoadNetwork'
import StreetProps from './StreetProps'
import { cityConfig as city } from './cityConfig'

export default function City({ wet = false, vegetation = 1 }: { wet?: boolean; vegetation?: number }) {
  return <group>
    <RigidBody type="fixed" colliders={false} position={[0, -0.5, 0]}>
      <CuboidCollider args={[city.bounds.halfWidth, 0.5, city.bounds.halfDepth]} />
      <mesh receiveShadow><boxGeometry args={[city.bounds.halfWidth * 2, 1, city.bounds.halfDepth * 2]} /><meshStandardMaterial color={city.colors.land} roughness={1} /></mesh>
    </RigidBody>
    <mesh position={[0, -0.12, -190]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[city.bounds.halfWidth * 2 + 30, 70]} />
      <meshPhysicalMaterial color={wet ? '#416b76' : city.colors.water} roughness={wet ? 0.22 : 0.34} metalness={0.12} clearcoat={0.42} clearcoatRoughness={0.24} />
    </mesh>
    <mesh position={[0, 0.015, -156]} receiveShadow>
      <boxGeometry args={[city.bounds.halfWidth * 2, 0.05, 9]} />
      <meshStandardMaterial color="#b5a887" roughness={0.94} />
    </mesh>
    <RoadNetwork wet={wet} />
    <CityBlocks />
    <StreetProps density={vegetation} />
  </group>
}
