import { useLayoutEffect, useMemo, useRef } from 'react'
import { InstancedMesh, Object3D } from 'three'
import { cityConfig as city } from './cityConfig'

const roadMat = <meshStandardMaterial color={city.colors.asphalt} roughness={0.96} />
const sidewalkMat = <meshStandardMaterial color={city.colors.sidewalk} roughness={0.92} />
const curbMat = <meshStandardMaterial color={city.colors.curb} roughness={0.86} />

function RoadStrip({ vertical, position, length, width, center = false }: { vertical: boolean; position: number; length: number; width: number; center?: boolean }) {
  const w = vertical ? width : length
  const d = vertical ? length : width
  const p: [number, number, number] = vertical ? [position, 0.015, 0] : [0, 0.015, position]
  return <group>
    <mesh position={p} receiveShadow><boxGeometry args={[w, 0.03, d]} />{roadMat}</mesh>
    {center && <>
      <mesh position={vertical ? [position, 0.035, 0] : [0, 0.035, position]}>
        <boxGeometry args={vertical ? [0.2, 0.012, length] : [length, 0.012, 0.2]} /><meshStandardMaterial color="#d9a957" roughness={0.85} />
      </mesh>
    </>}
  </group>
}

function SidewalkRun({ vertical, road, side, laneWidth }: { vertical: boolean; road: number; side: number; laneWidth: number }) {
  const width = 3.2
  const length = vertical ? city.road.halfDepth * 2 : city.road.halfWidth * 2
  const center = road + side * (laneWidth / 2 + width / 2)
  const position: [number, number, number] = vertical ? [center, 0.12, 0] : [0, 0.12, center]
  const curbPosition: [number, number, number] = vertical
    ? [road + side * (laneWidth / 2 + 0.12), 0.12, 0]
    : [0, 0.12, road + side * (laneWidth / 2 + 0.12)]
  const size: [number, number, number] = vertical ? [width, 0.22, length] : [length, 0.22, width]
  const curbSize: [number, number, number] = vertical ? [0.24, 0.25, length] : [length, 0.25, 0.24]
  return <>
    <mesh position={position} receiveShadow><boxGeometry args={size} />{sidewalkMat}</mesh>
    <mesh position={curbPosition} receiveShadow><boxGeometry args={curbSize} />{curbMat}</mesh>
  </>
}

function Crosswalks() {
  const half = Math.max(city.road.localWidth, city.road.avenueWidth) / 2 + 2.8
  const intersections = useMemo(() => city.streetsX.flatMap(x => city.streetsZ.map(z => [x, z] as const)), [])
  const stripes = useMemo(() => Array.from({ length: 7 }, (_, i) => -half + 1.5 + i * 1.25), [half])
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    if (!mesh.current) return
    const dummy = new Object3D()
    let index = 0
    for (const [x, z] of intersections) for (const offset of stripes) {
      for (const [px, pz, rotation] of [
        [x + offset, z - half + 0.75, 0], [x + offset, z + half - 0.75, 0],
        [x - half + 0.75, z + offset, Math.PI / 2], [x + half - 0.75, z + offset, Math.PI / 2],
      ]) {
        dummy.position.set(px, 0.05, pz)
        dummy.rotation.set(0, rotation, 0)
        dummy.updateMatrix()
        mesh.current.setMatrixAt(index++, dummy.matrix)
      }
    }
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [intersections, stripes, half])
  return <instancedMesh ref={mesh} args={[undefined, undefined, intersections.length * stripes.length * 4]}>
    <boxGeometry args={[0.65, 0.025, 2]} />
    <meshStandardMaterial color="#e6e2d4" roughness={0.85} />
  </instancedMesh>
}

export default function RoadNetwork() {
  const xRoads = city.streetsX
  const zRoads = city.streetsZ
  const length = city.road.halfDepth * 2
  const width = city.road.halfWidth * 2
  return <group>
    {xRoads.map(x => <group key={`xroad-${x}`}>
      <RoadStrip vertical length={length} position={x} width={x === 30 || x === -30 ? city.road.avenueWidth : city.road.localWidth} center={x === 30 || x === -30} />
      {[-1, 1].map(side => <SidewalkRun key={side} vertical road={x} side={side} laneWidth={x === 30 || x === -30 ? city.road.avenueWidth : city.road.localWidth} />)}
    </group>)}
    {zRoads.map(z => <group key={`zroad-${z}`}>
      <RoadStrip vertical={false} length={width} position={z} width={z === -6 || z === 54 ? city.road.avenueWidth : city.road.localWidth} center={z === -6 || z === 54} />
      {[-1, 1].map(side => <SidewalkRun key={side} vertical={false} road={z} side={side} laneWidth={z === -6 || z === 54 ? city.road.avenueWidth : city.road.localWidth} />)}
    </group>)}
    <Crosswalks />
  </group>
}
