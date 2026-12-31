import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Object3D } from 'three'
import { cityConfig as city } from './cityConfig'

function InstanceSet({ positions, children, color, castShadow = false, palette, scale = 1 }: { positions: [number, number, number][]; children: React.ReactNode; color: string; castShadow?: boolean; palette?: string[]; scale?: number }) {
  const mesh = useRef<InstancedMesh>(null)
  const matrices = useMemo(() => {
    const dummy = new Object3D()
    return positions.map(([x, y, z], index) => {
      dummy.position.set(x, y, z)
      const size = scale * (0.8 + ((index * 17) % 41) / 100)
      dummy.scale.set(size, size, size)
      dummy.rotation.y = ((index * 37) % 100) / 100 * Math.PI * 2
      dummy.updateMatrix()
      return dummy.matrix.clone()
    })
  }, [positions, scale])
  useLayoutEffect(() => {
    if (!mesh.current) return
    matrices.forEach((matrix, index) => mesh.current!.setMatrixAt(index, matrix))
    if (palette) positions.forEach((_, index) => mesh.current!.setColorAt(index, new Color(palette[(index * 13) % palette.length])))
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [matrices, palette, positions])
  return <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]} castShadow={castShadow} receiveShadow>
    {children}
    <meshStandardMaterial color={palette ? 'white' : color} roughness={0.9} />
  </instancedMesh>
}

function buildPropPositions() {
  const trees: [number, number, number][] = []
  const lights: [number, number, number][] = []
  const shrubs: [number, number, number][] = []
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
  for (const x of city.blockCenters) for (const z of [-96, -36, 24, 84]) {
    shrubs.push([x - 9, 0.72, z - 9], [x + 9, 0.72, z + 9])
  }
  return { trees, lights, shrubs }
}

function Sign({ x, z, rotation = 0, label }: { x: number; z: number; rotation?: number; label: string }) {
  return <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.055, 0.07, 2.4, 6]} /><meshStandardMaterial color="#505451" metalness={0.3} roughness={0.65} /></mesh>
    <mesh position={[0, 2.35, 0]}><boxGeometry args={[1.35, 0.62, 0.12]} /><meshStandardMaterial color="#28564c" roughness={0.62} /></mesh>
    <mesh position={[0, 2.35, 0.08]}><boxGeometry args={[0.96, 0.045, 0.02]} /><meshStandardMaterial color="#e3dfcb" emissive="#aaa78f" emissiveIntensity={0.08} /></mesh>
    <mesh position={[0, 2.34, 0.095]}><boxGeometry args={[0.09, 0.2, 0.02]} /><meshStandardMaterial color={label === 'P' ? '#e2e1d4' : '#d7d2c1'} /></mesh>
  </group>
}

export default function StreetProps({ density = 1 }: { density?: number }) {
  const props = useMemo(buildPropPositions, [])
  const trees = useMemo(() => props.trees.filter((_, index) => index % Math.max(1, Math.round(1 / density)) === 0), [density, props])
  const lights = props.lights
  const shrubs = useMemo(() => props.shrubs.filter((_, index) => index % Math.max(1, Math.round(1 / density)) === 0), [density, props])
  const canopyPalette = useMemo(() => ['#405e47', '#4d6e50', '#5d7853', '#49684d', '#6b8059'], [])
  const shrubPalette = useMemo(() => ['#526c4d', '#607a52', '#76875b', '#435d48'], [])
  return <group>
    <InstanceSet positions={trees} color="#665548" castShadow><cylinderGeometry args={[0.16, 0.24, 4.2, 7]} /></InstanceSet>
    <InstanceSet positions={trees.map(([x, , z]) => [x, 4.1, z] as [number, number, number])} color="#547159" castShadow palette={canopyPalette} scale={1.05}><icosahedronGeometry args={[1.55, 1]} /></InstanceSet>
    <InstanceSet positions={shrubs} color="#61734e" palette={shrubPalette} scale={1.1}><dodecahedronGeometry args={[0.85, 0]} /></InstanceSet>
    <InstanceSet positions={lights} color="#454b49" castShadow><cylinderGeometry args={[0.075, 0.11, 6.2, 7]} /></InstanceSet>
    <InstanceSet positions={lights.map(([x, y, z]) => [x + 0.42, y + 2.4, z] as [number, number, number])} color="#d4cba8"><boxGeometry args={[0.8, 0.14, 0.18]} /></InstanceSet>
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
