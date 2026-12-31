import { useCallback, useEffect, useRef, useState } from 'react'
import MainScene from './scenes/MainScene'
import DrivingHUD from './components/HUD/DrivingHUD'
import { useDriveInput } from './game/controls/useDriveInput'
import { cameraConfig, cameraModes, type CameraMode } from './components/Camera/cameraConfig'
import { graphicsLevels, type GraphicsLevel } from './game/config/graphicsConfig'

export default function App() {
  const input = useDriveInput()
  const [speed, setSpeed] = useState(0)
  const [cameraMode, setCameraMode] = useState<CameraMode>('standard')
  const [quality, setQuality] = useState<GraphicsLevel>('high')
  const [rainy, setRainy] = useState(false)
  const [cameraNotice, setCameraNotice] = useState('')
  const [recenterToken, setRecenterToken] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const noticeTimer = useRef<number | null>(null)
  const reset = useCallback(() => { setResetToken(value => value + 1); setPaused(false) }, [])
  const cycleCamera = useCallback(() => {
    const next = cameraModes[(cameraModes.indexOf(cameraMode) + 1) % cameraModes.length]
    setCameraMode(next)
    setCameraNotice(cameraConfig[next].label)
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setCameraNotice(''), 1250)
  }, [cameraMode])
  const cycleQuality = useCallback(() => setQuality(value => graphicsLevels[(graphicsLevels.indexOf(value) + 1) % graphicsLevels.length]), [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.key.toLowerCase() === 'c') cycleCamera()
      if (event.key.toLowerCase() === 'r') reset()
      if (event.key.toLowerCase() === 'h') setHidden(value => !value)
      if (event.key.toLowerCase() === 'g') cycleQuality()
      if (event.key.toLowerCase() === 't') setRainy(value => !value)
      if (event.key === 'Escape') setPaused(value => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cycleCamera, cycleQuality, reset])
  useEffect(() => () => { if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current) }, [])
  return <main className="game-shell">
    <MainScene input={input} paused={paused} cameraMode={cameraMode} recenterToken={recenterToken} resetToken={resetToken} onSpeed={setSpeed} quality={quality} rainy={rainy} />
    <DrivingHUD speed={speed} cameraMode={cameraMode} cameraNotice={cameraNotice} quality={quality} rainy={rainy} hidden={hidden} paused={paused} onCameraCycle={cycleCamera} onQualityCycle={cycleQuality} onToggleRain={() => setRainy(value => !value)} onRecenter={() => setRecenterToken(value => value + 1)} onPause={() => setPaused(true)} onResume={() => setPaused(false)} onReset={reset} onToggleGuide={() => setHidden(value => !value)} />
  </main>
}
