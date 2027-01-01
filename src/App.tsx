import { useCallback, useEffect, useRef, useState } from 'react'
import MainScene from './scenes/MainScene'
import DrivingHUD from './components/HUD/DrivingHUD'
import { useDriveInput } from './game/controls/useDriveInput'
import { cameraConfig, cameraModes, type CameraMode } from './components/Camera/cameraConfig'
import { graphicsLevels, type GraphicsLevel } from './game/config/graphicsConfig'
import { idleTelemetry } from './game/telemetry'
import { useDrivingAudio, type AudioPreferences } from './game/audio/useDrivingAudio'

type SavedSettings = { quality: GraphicsLevel; rainy: boolean; audio: AudioPreferences }
const settingsKey = 'open-road-driver-preferences-v1'
const defaultSettings: SavedSettings = { quality: 'high', rainy: false, audio: { master: 0.72, engine: 0.72, effects: 0.68, environment: 0.5, muted: false } }

function loadSettings(): SavedSettings {
  try {
    const parsed = JSON.parse(localStorage.getItem(settingsKey) || 'null') as Partial<SavedSettings> | null
    if (!parsed) return defaultSettings
    const quality = graphicsLevels.includes(parsed.quality as GraphicsLevel) ? parsed.quality as GraphicsLevel : defaultSettings.quality
    const audio = parsed.audio ? { ...defaultSettings.audio, ...parsed.audio } : defaultSettings.audio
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
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const noticeTimer = useRef<number | null>(null)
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
    void audio.enableAudio()
    setStarted(true)
    setPaused(false)
  }, [audio.enableAudio])
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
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
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLButtonElement) {
        if (event.key === 'Escape' && settingsOpen) setSettingsOpen(false)
        return
      }
      if (!started) return
      if (event.key.toLowerCase() === 'c') cycleCamera()
      if (event.key.toLowerCase() === 'r') reset()
      if (event.key.toLowerCase() === 'h') setHidden(value => !value)
      if (event.key.toLowerCase() === 'g') cycleQuality()
      if (event.key.toLowerCase() === 't') toggleRain()
      if (event.key === 'Escape') {
        if (settingsOpen) setSettingsOpen(false)
        else setPaused(value => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cycleCamera, cycleQuality, reset, settingsOpen, started, toggleRain])

  const setAudioPreference = <K extends keyof AudioPreferences>(key: K, value: AudioPreferences[K]) => {
    setSettings(current => ({ ...current, audio: { ...current.audio, [key]: value } }))
  }

  return <main className="game-shell">
    <MainScene input={input} paused={!started || paused || settingsOpen} cameraMode={cameraMode} recenterToken={recenterToken} resetToken={resetToken} onTelemetry={setTelemetry} quality={settings.quality} rainy={settings.rainy} />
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
      onToggleSettings={() => setSettingsOpen(value => !value)}
      onToggleMute={() => setAudioPreference('muted', !settings.audio.muted)}
      onEnableAudio={() => { void audio.enableAudio() }}
      onSetVolume={(key, value) => setAudioPreference(key, value)}
      onToggleGuide={() => setHidden(value => !value)}
      onToggleFullscreen={toggleFullscreen}
    />
  </main>
}
