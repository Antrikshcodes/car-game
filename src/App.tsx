import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import DrivingHUD from './components/HUD/DrivingHUD'
import { useDriveInput } from './game/controls/useDriveInput'
import { cameraConfig, cameraModes, type CameraMode } from './components/Camera/cameraConfig'
import { graphicsLevels, type GraphicsLevel } from './game/config/graphicsConfig'
import { idleTelemetry } from './game/telemetry'
import { useDrivingAudio, type AudioPreferences } from './game/audio/useDrivingAudio'

const MainScene = lazy(() => import('./scenes/MainScene'))

type SavedSettings = { quality: GraphicsLevel; rainy: boolean; audio: AudioPreferences }
const settingsKey = 'open-road-driver-preferences-v1'
const defaultSettings: SavedSettings = { quality: 'high', rainy: false, audio: { master: 0.72, engine: 0.72, effects: 0.68, environment: 0.5, muted: false } }

function loadSettings(): SavedSettings {
  try {
    const parsed = JSON.parse(localStorage.getItem(settingsKey) || 'null') as Partial<SavedSettings> | null
    if (!parsed) return defaultSettings
    const quality = graphicsLevels.includes(parsed.quality as GraphicsLevel) ? parsed.quality as GraphicsLevel : defaultSettings.quality
    const savedAudio = parsed.audio
    const volume = (key: keyof Omit<AudioPreferences, 'muted'>) => {
      const value = savedAudio?.[key]
      return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : defaultSettings.audio[key]
    }
    const audio: AudioPreferences = { master: volume('master'), engine: volume('engine'), effects: volume('effects'), environment: volume('environment'), muted: typeof savedAudio?.muted === 'boolean' ? savedAudio.muted : defaultSettings.audio.muted }
    return { quality, rainy: Boolean(parsed.rainy), audio }
  } catch { return defaultSettings }
}

export default function App() {
  const [settings, setSettings] = useState<SavedSettings>(loadSettings)
  const [telemetry, setTelemetry] = useState(idleTelemetry)
  const [cameraMode, setCameraMode] = useState<CameraMode>('standard')
  const [cameraNotice, setCameraNotice] = useState('')
  const [recenterToken, setRecenterToken] = useState(0)
  const [paused, setPaused] = useState(false)
  const [started, setStarted] = useState(false)
  const [sceneRequested, setSceneRequested] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [sceneError, setSceneError] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const noticeTimer = useRef<number | null>(null)
  const loadingTimer = useRef<number | null>(null)
  const startRequested = useRef(false)
  const input = useDriveInput(started && !paused && !settingsOpen)
  const audio = useDrivingAudio(telemetry, settings.audio, paused || !started || settingsOpen)

  const reset = useCallback(() => { setResetToken(value => value + 1); setPaused(false); setStarted(true); setSettingsOpen(false) }, [])
  const cycleCamera = useCallback(() => {
    const next = cameraModes[(cameraModes.indexOf(cameraMode) + 1) % cameraModes.length]
    setCameraMode(next)
    setCameraNotice(cameraConfig[next].label)
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setCameraNotice(''), 1250)
  }, [cameraMode])
  const cycleQuality = useCallback(() => setSettings(value => ({ ...value, quality: graphicsLevels[(graphicsLevels.indexOf(value.quality) + 1) % graphicsLevels.length] })), [])
  const selectQuality = useCallback((quality: GraphicsLevel) => setSettings(value => ({ ...value, quality })), [])
  const toggleRain = useCallback(() => setSettings(value => ({ ...value, rainy: !value.rainy })), [])
  const startDriving = useCallback(() => {
    startRequested.current = true
    setSceneError(false)
    setSceneRequested(true)
    void audio.enableAudio()
    if (sceneReady) { setStarted(true); setPaused(false); return }
    if (loadingTimer.current !== null) window.clearTimeout(loadingTimer.current)
    loadingTimer.current = window.setTimeout(() => setSceneError(true), 30000)
  }, [audio.enableAudio, sceneReady])
  const onSceneReady = useCallback(() => {
    setSceneReady(true)
    setSceneError(false)
    if (loadingTimer.current !== null) window.clearTimeout(loadingTimer.current)
    if (startRequested.current) { setStarted(true); setPaused(false) }
  }, [])
  const toggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
      else void document.documentElement.requestFullscreen().catch(() => {})
    } catch { /* browser does not expose fullscreen in this context */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(settingsKey, JSON.stringify(settings)) } catch { /* preferences remain in memory */ }
  }, [settings])
  useEffect(() => {
    const change = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  useEffect(() => () => { if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current) }, [])
  useEffect(() => () => { if (loadingTimer.current !== null) window.clearTimeout(loadingTimer.current) }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.key === 'Escape') {
        if (!started) return
        if (settingsOpen) setSettingsOpen(false)
        else setPaused(value => !value)
        return
      }
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, button, select, textarea, [contenteditable="true"]')) return
      if (!started) return
      if (event.key.toLowerCase() === 'c') cycleCamera()
      if (event.key.toLowerCase() === 'r') reset()
      if (event.key.toLowerCase() === 'h') setHidden(value => !value)
      if (event.key.toLowerCase() === 'g') cycleQuality()
      if (event.key.toLowerCase() === 't') toggleRain()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cycleCamera, cycleQuality, reset, settingsOpen, started, toggleRain])

  const setAudioPreference = <K extends keyof AudioPreferences>(key: K, value: AudioPreferences[K]) => {
    setSettings(current => ({ ...current, audio: { ...current.audio, [key]: value } }))
  }

  return <main className="game-shell">
    {sceneRequested && <Suspense fallback={null}><MainScene input={input} paused={!started || paused || settingsOpen} cameraMode={cameraMode} recenterToken={recenterToken} resetToken={resetToken} onTelemetry={setTelemetry} onReady={onSceneReady} quality={settings.quality} rainy={settings.rainy} /></Suspense>}
    <DrivingHUD
      telemetry={telemetry}
      cameraMode={cameraMode}
      cameraNotice={cameraNotice}
      quality={settings.quality}
      rainy={settings.rainy}
      audioEnabled={audio.enabled}
      audioPrefs={settings.audio}
      hidden={hidden}
      paused={paused}
      started={started}
      sceneRequested={sceneRequested}
      sceneReady={sceneReady}
      sceneError={sceneError}
      settingsOpen={settingsOpen}
      fullscreen={fullscreen}
      onCameraCycle={cycleCamera}
      onQualityCycle={cycleQuality}
      onSelectQuality={selectQuality}
      onToggleRain={toggleRain}
      onRecenter={() => setRecenterToken(value => value + 1)}
      onPause={() => setPaused(true)}
      onResume={() => { setPaused(false); setSettingsOpen(false) }}
      onReset={reset}
      onStart={startDriving}
      onRetryLoad={() => window.location.reload()}
      onToggleSettings={() => setSettingsOpen(value => !value)}
      onToggleMute={() => setAudioPreference('muted', !settings.audio.muted)}
      onEnableAudio={() => { void audio.enableAudio() }}
      onSetVolume={(key, value) => setAudioPreference(key, value)}
      onToggleGuide={() => setHidden(value => !value)}
      onToggleFullscreen={toggleFullscreen}
    />
  </main>
}
