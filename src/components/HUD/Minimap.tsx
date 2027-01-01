import { useEffect, useRef } from 'react'
import { cityConfig } from '../Environment/cityConfig'
import type { VehicleTelemetry } from '../../game/telemetry'

const SIZE = 184
const SCALE = 0.82

export default function Minimap({ telemetry }: { telemetry: VehicleTelemetry }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const node = canvas.current
    const ctx = node?.getContext('2d')
    if (!node || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    node.width = SIZE * dpr
    node.height = SIZE * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.save()
    ctx.beginPath()
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 4, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = 'rgba(20, 29, 29, .87)'
    ctx.fillRect(0, 0, SIZE, SIZE)
    const cosine = Math.cos(telemetry.yaw)
    const sine = Math.sin(telemetry.yaw)
    const toScreen = (x: number, z: number) => {
      const dx = x - telemetry.x
      const dz = z - telemetry.z
      return [SIZE / 2 + (dx * cosine - dz * sine) * SCALE, SIZE / 2 + (dx * sine + dz * cosine) * SCALE] as const
    }
    for (const x of cityConfig.streetsX) {
      const start = toScreen(x, -cityConfig.road.halfDepth)
      const end = toScreen(x, cityConfig.road.halfDepth)
      ctx.beginPath()
      ctx.moveTo(start[0], start[1])
      ctx.lineTo(end[0], end[1])
      ctx.lineWidth = (x === -30 || x === 30 ? cityConfig.road.avenueWidth : cityConfig.road.localWidth) * SCALE + 4
      ctx.strokeStyle = '#69726f'
      ctx.stroke()
      ctx.lineWidth = Math.max(2, ctx.lineWidth - 4)
      ctx.strokeStyle = '#27302f'
      ctx.stroke()
    }
    for (const z of cityConfig.streetsZ) {
      const start = toScreen(-cityConfig.road.halfWidth, z)
      const end = toScreen(cityConfig.road.halfWidth, z)
      ctx.beginPath()
      ctx.moveTo(start[0], start[1])
      ctx.lineTo(end[0], end[1])
      ctx.lineWidth = (z === -6 || z === 54 ? cityConfig.road.avenueWidth : cityConfig.road.localWidth) * SCALE + 4
      ctx.strokeStyle = '#69726f'
      ctx.stroke()
      ctx.lineWidth = Math.max(2, ctx.lineWidth - 4)
      ctx.strokeStyle = '#27302f'
      ctx.stroke()
    }
    ctx.restore()
    ctx.beginPath()
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 3, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(231, 234, 223, .68)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.save()
    ctx.translate(SIZE / 2, SIZE / 2)
    ctx.fillStyle = '#d5bc7a'
    ctx.strokeStyle = '#f4f0de'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(0, -10)
    ctx.lineTo(7, 8)
    ctx.lineTo(0, 4)
    ctx.lineTo(-7, 8)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }, [telemetry.x, telemetry.z, telemetry.yaw])

  return <div className="minimap" aria-label="Rotating minimap showing nearby roads and the vehicle position">
    <canvas ref={canvas} width={SIZE} height={SIZE} />
    <span className="minimap-north">N</span>
    <span className="minimap-label">DOWNTOWN</span>
  </div>
}
