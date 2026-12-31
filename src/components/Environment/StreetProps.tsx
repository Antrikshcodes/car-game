import { useLayoutEffect, useMemo, useRef } from 'react'
import { InstancedMesh, Object3D } from 'three'
import { cityConfig as city } from './cityConfig'

function InstanceSet({ positions, children, color, castShadow = false }: { positions: [number, number, number][]; children: React.ReactNode; color: string; castShadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  const matrices = useMemo(() => {
    const dummy = new Object3D()
    return positions.map(([x, y, z]) => {
      dummy.position.set(x, y, z)
      dummy.updateMatrix()
      return dummy.matrix.clone()
    })
  }, [positions])
  useLayoutEffect(() => {
    if (!mesh.current) return
    matrices.forEach((matrix, index) => mesh.current!.setMatrixAt(index, matrix))
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [matrices])
  return <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]} castShadow={castShadow} receiveShadow>
    {children}
    <meshStandardMaterial color={color} roughness={0.9} />
  </instancedMesh>
}

function buildPropPositions() {
  const trees: [number, number, number][] = []
  const lights: [number, number, number][] = []
  for (const x of city.streetsX) for (let z = -138; z <= 138; z += 24) {
    if (city.streetsZ.some(crossing => Math.abs(z - crossing) < 13)) continue
    for (const side of [-1, 1]) {
      const width = x === -30 || x === 30 ? city.road.avenueWidth : city.road.localWidth
      trees.push([x + side * (width / 2 + 2.4), 2.1, z])
      if (z % 48 === 0) lights.push([x + side * (width / 2 + 2.4), 3.1, z + 6])
    }
  }
  for (const z of city.streetsZ) for (let x = -138; x <= 138; x += 24) {
    if (city.streetsX.some(crossing => Math.abs(x - crossing) < 13)) continue
    for (const side of [-1, 1]) {
      const width = z === -6 || z === 54 ? city.road.avenueWidth : city.road.localWidth
      trees.push([x, 2.1, z + side * (width / 2 + 2.4)])
      if (x % 48 === 0) lights.push([x + 6, 3.1, z + side * (width / 2 + 2.4)])
    }
  }
  return { trees, lights }
}

function Sign({ x, z, rotation = 0, label }: { x: number; z: number; rotation?: number; label: string }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.055, 0.07, 2.4, 6]} /><meshStandardMaterial color="#505451" metalness={0.3} roughness={0.65} /></mesh>
    <mesh position={[0, 2.35, 0]}><boxGeometry args={[1.35, 0.62, 0.12]} /><meshStandardMaterial color="#28564c" roughness={0.62} /></mesh>
    <mesh position={[0, 2.35, 0.08]}><boxGeometry args={[0.96, 0.045, 0.02]} /><meshStandardMaterial color="#e3dfcb" emissive="#aaa78f" emissiveIntensity={0.08} /></mesh>
    <mesh position={[0, 2.34, 0.095]}><boxGeometry args={[0.09, 0.2, 0.02]} /><meshStandardMaterial color={label === 'P' ? '#e2e1d4' : '#d7d2c1'} /></mesh>
  </group>
}

export default function StreetProps() {
  const props = useMemo(buildPropPositions, [])
  return <group>
    <InstanceSet positions={props.trees} color="#665548" castShadow><cylinderGeometry args={[0.16, 0.24, 4.2, 7]} /></InstanceSet>
    <InstanceSet positions={props.trees.map(([x, , z]) => [x, 4.1, z] as [number, number, number])} color="#547159" castShadow><icosahedronGeometry args={[1.65, 1]} /></InstanceSet>
    <InstanceSet positions={props.lights} color="#454b49" castShadow><cylinderGeometry args={[0.075, 0.11, 6.2, 7]} /></InstanceSet>
    <InstanceSet positions={props.lights.map(([x, y, z]) => [x + 0.42, y + 2.4, z] as [number, number, number])} color="#d4cba8"><boxGeometry args={[0.8, 0.14, 0.18]} /></InstanceSet>
    <Sign x={-138} z={-119} label="P" />
    <Sign x={78} z={-119} rotation={Math.PI / 2} label="P" />
    {[-126, -66, -6, 54, 114].map(z => <group key={`barrier-${z}`} position={[0, 0, z]}>
      {[-1, 1].map(side => <mesh key={side} position={[side * 164, 0.72, 0]} castShadow><boxGeometry args={[0.5, 1.44, 18]} /><meshStandardMaterial color="#b8b8ae" roughness={0.84} /></mesh>)}
    </group>)}
    <group position={[0, 0, -157]}>
      {Array.from({ length: 29 }, (_, i) => <mesh key={i} position={[-168 + i * 12, 0.62, 0]} castShadow><boxGeometry args={[0.24, 1.24, 0.24]} /><meshStandardMaterial color="#b4b1a5" roughness={0.86} /></mesh>)}
    </group>
  </group>
}
