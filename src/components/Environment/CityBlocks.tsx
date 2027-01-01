import { useLayoutEffect, useMemo, useRef } from 'react'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { InstancedMesh, Object3D } from 'three'
import { cityConfig as city } from './cityConfig'

const facades = ['#b8ad9c', '#8d9998', '#c5b8a2', '#9a9185', '#788789', '#b4b2a8', '#a58e79']
const glass = ['#526d73', '#627a7e', '#445e67', '#71868a']

function WindowGrid({ width, depth, floors, columns, residential, seed, windowColor }: { width: number; depth: number; floors: number; columns: number; residential: boolean; seed: number; windowColor: string }) {
  const mesh = useRef<InstancedMesh>(null)
  const windows = useMemo(() => Array.from({ length: floors * columns }, (_, i) => {
    const floor = Math.floor(i / columns)
    const col = i % columns
    const px = -width / 2 + 2.3 + col * ((width - 4.6) / Math.max(1, columns - 1))
    const py = -floors * 3.15 / 2 + 1.85 + floor * 3.15
    return { px, py, balcony: residential && floor > 0 && (col + floor + seed) % 2 === 0 }
  }), [columns, floors, residential, seed, width])
  useLayoutEffect(() => {
    if (!mesh.current) return
    const dummy = new Object3D()
    windows.forEach(({ px, py }, index) => {
      dummy.position.set(px, py, depth / 2 + 0.025)
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(index, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [depth, windows])
  const windowWidth = residential ? 1.25 : 1.75
  const windowHeight = residential ? 1.2 : 1.65
  return <>
    <instancedMesh ref={mesh} args={[undefined, undefined, windows.length]} castShadow receiveShadow>
      <boxGeometry args={[windowWidth, windowHeight, 0.05]} />
      <meshStandardMaterial color={windowColor} metalness={0.28} roughness={0.3} />
    </instancedMesh>
    {windows.filter(window => window.balcony).map(({ px, py }, index) => <group key={`balcony-${index}`} position={[px, py, depth / 2 + 0.025]}>
      <mesh position={[0, -0.72, 0.48]}><boxGeometry args={[1.75, 0.12, 0.95]} /><meshStandardMaterial color="#8f887b" roughness={0.85} /></mesh>
      <mesh position={[0, -0.43, 0.88]}><boxGeometry args={[1.75, 0.55, 0.07]} /><meshStandardMaterial color="#a5a69e" metalness={0.5} roughness={0.35} /></mesh>
    </group>)}
  </>
}

function Building({ x, z, seed, residential = false }: { x: number; z: number; seed: number; residential?: boolean }) {
  const width = 20 + seed % 4 * 2.2
  const depth = 19 + (seed * 3) % 4 * 2.1
  const floors = residential ? 2 + seed % 3 : 3 + (seed * 7) % 9
  const height = floors * 3.15
  const color = facades[seed % facades.length]
  const windowColor = glass[(seed + 1) % glass.length]
  const columns = Math.max(3, Math.floor(width / 4.6))
  return <RigidBody type="fixed" colliders={false} position={[x, height / 2, z]}>
    <CuboidCollider args={[width / 2, height / 2, depth / 2]} />
    <mesh castShadow receiveShadow><boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={color} roughness={residential ? 0.82 : 0.68} metalness={residential ? 0.02 : 0.08} /></mesh>
    <mesh position={[0, height / 2 + 0.1, 0]} castShadow><boxGeometry args={[width + 0.5, 0.2, depth + 0.5]} /><meshStandardMaterial color={seed % 2 ? '#565b5a' : '#686a63'} roughness={0.88} /></mesh>
    <WindowGrid width={width} depth={depth} floors={floors} columns={columns} residential={residential} seed={seed} windowColor={windowColor} />
    <mesh position={[0, 1.55 - height / 2, depth / 2 + 0.07]}><boxGeometry args={[2.3, 2.9, 0.1]} /><meshStandardMaterial color="#273a3e" metalness={0.35} roughness={0.26} /></mesh>
    {!residential && <>
      <mesh position={[0, Math.min(height / 2 - 1, 5.2), depth / 2 + 0.09]}><boxGeometry args={[width * 0.44, 0.52, 0.12]} /><meshStandardMaterial color={seed % 2 ? '#e2c78e' : '#d3d8d4'} emissive="#4b493a" emissiveIntensity={0.12} roughness={0.5} /></mesh>
      <mesh position={[0, 3.05 - height / 2, depth / 2 + 0.3]} castShadow><boxGeometry args={[3.4, 0.18, 0.72]} /><meshStandardMaterial color="#555b57" metalness={0.18} roughness={0.6} /></mesh>
      {[-1.48, 1.48].map(side => <mesh key={`entry-light-${side}`} position={[side, 1.9 - height / 2, depth / 2 + 0.13]}>
        <boxGeometry args={[0.12, 0.34, 0.08]} />
        <meshStandardMaterial color="#f0cf85" emissive="#efb95d" emissiveIntensity={0.42} roughness={0.4} />
      </mesh>)}
      {seed % 3 === 0 && <mesh position={[(seed % 5 - 2) * 1.8, height / 2 + 0.52, (seed % 4 - 1.5) * 1.6]} castShadow>
        <boxGeometry args={[2.6, 0.82, 1.9]} />
        <meshStandardMaterial color="#747a75" metalness={0.28} roughness={0.76} />
      </mesh>}
    </>}
  </RigidBody>
}

function ParkingLot({ x, z }: { x: number; z: number }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.045, 0]} receiveShadow><boxGeometry args={[44, 0.06, 40]} /><meshStandardMaterial color="#3d4342" roughness={0.95} /></mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const px = -18 + i * 4.5
      return <group key={i}>
        <mesh position={[px, 0.09, -10]}><boxGeometry args={[0.12, 0.025, 11]} /><meshStandardMaterial color="#e4e1d6" roughness={0.9} /></mesh>
        <mesh position={[px, 0.09, 10]}><boxGeometry args={[0.12, 0.025, 11]} /><meshStandardMaterial color="#e4e1d6" roughness={0.9} /></mesh>
      </group>
    })}
    <mesh position={[0, 0.09, 0]}><boxGeometry args={[6, 0.025, 36]} /><meshStandardMaterial color="#303536" roughness={0.9} /></mesh>
    <mesh position={[0, 2.2, -18]} castShadow><boxGeometry args={[44, 4.4, 1]} /><meshStandardMaterial color="#b8b5aa" roughness={0.88} /></mesh>
    <mesh position={[0, 2.2, 18]} castShadow><boxGeometry args={[44, 4.4, 1]} /><meshStandardMaterial color="#b8b5aa" roughness={0.88} /></mesh>
    <mesh position={[-21.5, 2.2, 0]} castShadow><boxGeometry args={[1, 4.4, 36]} /><meshStandardMaterial color="#b8b5aa" roughness={0.88} /></mesh>
    {[-10.5, 10.5].map(pz => <mesh key={pz} position={[21.5, 2.2, pz]} castShadow><boxGeometry args={[1, 4.4, 15]} /><meshStandardMaterial color="#b8b5aa" roughness={0.88} /></mesh>)}
    {[-19, -10, 0, 10, 19].map(px => <mesh key={px} position={[px, 2.2, 0]}><boxGeometry args={[0.32, 4.4, 36]} /><meshStandardMaterial color="#797e78" roughness={0.9} /></mesh>)}
    <mesh position={[0, 4.42, 0]} castShadow><boxGeometry args={[44, 0.45, 40]} /><meshStandardMaterial color="#82847d" roughness={0.9} /></mesh>
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[22, 0.3, 0.5]} position={[0, 2.2, -18]} />
      <CuboidCollider args={[22, 0.3, 0.5]} position={[0, 2.2, 18]} />
      <CuboidCollider args={[0.5, 0.3, 18]} position={[-21.5, 2.2, 0]} />
      <CuboidCollider args={[0.5, 0.3, 7.5]} position={[21.5, 2.2, -10.5]} />
      <CuboidCollider args={[0.5, 0.3, 7.5]} position={[21.5, 2.2, 10.5]} />
      <CuboidCollider args={[22, 0.25, 20]} position={[0, 4.2, 0]} />
    </RigidBody>
  </group>
}

export default function CityBlocks() {
  const zCenters = [-96, -36, 24, 84]
  let seed = 0
  return <group>
    {city.blockCenters.flatMap(x => zCenters.map(z => {
      seed += 1
      if (x === 60 && z === 84) return <ParkingLot key="parking" x={x} z={z} />
      const residential = (seed % 4 === 0) || (Math.abs(x) === 120 && z > 0)
      return <Building key={`${x}:${z}`} x={x + (seed % 2 ? -3 : 3)} z={z + ((seed * 3) % 2 ? -2 : 2)} seed={seed} residential={residential} />
    }))}
  </group>
}
