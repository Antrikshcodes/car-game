import { useCallback, useEffect, useState } from 'react'
import MainScene from './scenes/MainScene'
import DrivingHUD from './components/HUD/DrivingHUD'
import { useDriveInput } from './game/controls/useDriveInput'

export default function App() {
  const input = useDriveInput()
  const [speed, setSpeed] = useState(0)
  const [wide, setWide] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const reset = useCallback(() => { setResetToken(value => value + 1); setPaused(false) }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.key.toLowerCase() === 'c') setWide(value => !value)
      if (event.key.toLowerCase() === 'r') reset()
      if (event.key.toLowerCase() === 'h') setHidden(value => !value)
      if (event.key === 'Escape') setPaused(value => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reset])
  return <main className="game-shell">
    <MainScene input={input} paused={paused} wide={wide} resetToken={resetToken} onSpeed={setSpeed} />
    <DrivingHUD speed={speed} wide={wide} hidden={hidden} paused={paused} onPause={() => setPaused(true)} onResume={() => setPaused(false)} onReset={reset} onToggleGuide={() => setHidden(value => !value)} />
  </main>
}
