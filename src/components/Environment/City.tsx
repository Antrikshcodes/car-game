import { CuboidCollider, RigidBody } from '@react-three/rapier'

const blocks = [-48, -24, 24, 48]
const palette = ['#9a9589', '#b0a99b', '#747b78', '#c0b5a2', '#8a8d87', '#a49a8b']

function Building({ x, z, seed }: { x: number; z: number; seed: number }) {
  const width = 10 + (seed % 4) * 1.5
  const depth = 9 + ((seed * 3) % 4) * 1.2
  const height = 9 + (seed % 5) * 2.6
  const color = palette[seed % palette.length]
  return <RigidBody type="fixed" colliders={false} position={[x, height / 2, z]}>
    <group>
      <CuboidCollider args={[width / 2, height / 2, depth / 2]} />
      <mesh castShadow receiveShadow><boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={color} roughness={0.88} /></mesh>
      <mesh position={[0, height / 2 + 0.06, 0]}><boxGeometry args={[width + 0.22, 0.16, depth + 0.22]} /><meshStandardMaterial color="#5a5a54" roughness={0.85} /></mesh>
      {Array.from({ length: Math.max(1, Math.floor(height / 3)) }, (_, floor) => Array.from({ length: 3 }, (_, col) => (
        <mesh key={`${floor}-${col}`} position={[-width * 0.32 + col * width * 0.32, -height / 2 + 1.8 + floor * 2.6, depth / 2 + 0.012]}>
          <boxGeometry args={[1.2, 1.25, 0.025]} /><meshStandardMaterial color={seed % 3 === 0 ? '#52666b' : '#75868a'} metalness={0.18} roughness={0.32} />
        </mesh>
      ))) }
      <mesh position={[0, -height / 2 + 1.05, depth / 2 + 0.025]}><boxGeometry args={[1.65, 2.1, 0.06]} /><meshStandardMaterial color="#554a3e" roughness={0.7} /></mesh>
    </group>
  </RigidBody>
}

function Tree({ x, z }: { x: number; z: number }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.18, 0.28, 2.4, 8]} /><meshStandardMaterial color="#615344" roughness={0.95} /></mesh>
    <mesh position={[0, 3.1, 0]} castShadow><icosahedronGeometry args={[1.3, 1]} /><meshStandardMaterial color="#526756" roughness={0.95} /></mesh>
    <RigidBody type="fixed" colliders={false} position={[0, 1, 0]}><CuboidCollider args={[0.35, 1, 0.35]} /></RigidBody>
  </group>
}

function Lamp({ x, z }: { x: number; z: number }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 3.3, 0]} castShadow><cylinderGeometry args={[0.07, 0.1, 6.6, 8]} /><meshStandardMaterial color="#444b49" metalness={0.55} roughness={0.5} /></mesh>
    <mesh position={[0.55, 6.35, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 1.15, 8]} /><meshStandardMaterial color="#444b49" metalness={0.5} /></mesh>
    <mesh position={[1.04, 6.22, 0]}><boxGeometry args={[0.42, 0.16, 0.3]} /><meshStandardMaterial color="#d4d2c5" emissive="#c5bc91" emissiveIntensity={0.16} /></mesh>
  </group>
}

export default function City() {
  let seed = 0
  return <group>
    <RigidBody type="fixed" colliders={false} position={[0, -0.32, 0]}><CuboidCollider args={[90, 0.3, 90]} /><mesh receiveShadow><boxGeometry args={[180, 0.6, 180]} /><meshStandardMaterial color="#303b3b" roughness={1} /></mesh></RigidBody>
    {[-60, -30, 0, 30, 60].map((offset) => <group key={offset}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset, 0.012, 0]} receiveShadow><planeGeometry args={[12, 180]} /><meshStandardMaterial color="#303334" roughness={0.96} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.013, offset]} receiveShadow><planeGeometry args={[180, 12]} /><meshStandardMaterial color="#303334" roughness={0.96} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset - 3, 0.018, 0]}><planeGeometry args={[0.12, 180]} /><meshStandardMaterial color="#d6c9a5" roughness={0.8} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset + 3, 0.018, 0]}><planeGeometry args={[0.12, 180]} /><meshStandardMaterial color="#d6c9a5" roughness={0.8} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, offset - 3]}><planeGeometry args={[180, 0.12]} /><meshStandardMaterial color="#d6c9a5" roughness={0.8} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, offset + 3]}><planeGeometry args={[180, 0.12]} /><meshStandardMaterial color="#d6c9a5" roughness={0.8} /></mesh>
    </group>)}
    {blocks.map((x) => blocks.map((z) => {
      seed += 1
      const sx = x + (seed % 2 ? -5.1 : 5.1)
      const sz = z + (seed % 3 ? -4.1 : 4.1)
      return <Building key={`${x}:${z}`} x={sx} z={sz} seed={seed} />
    }))}
    {[-42, -18, 18, 42].map((offset) => <group key={`props-${offset}`}>
      <Tree x={offset} z={-11} /><Tree x={offset} z={11} />
      <Lamp x={offset - 3} z={-8} /><Lamp x={offset + 3} z={8} />
    </group>)}
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[8, 8.25, 32]} /><meshStandardMaterial color="#c1b99f" /></mesh>
  </group>
}
