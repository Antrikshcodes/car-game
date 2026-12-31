import { cameraConfig, type CameraMode } from '../Camera/cameraConfig'
import type { GraphicsLevel } from '../../game/config/graphicsConfig'

type Props = { speed: number; cameraMode: CameraMode; cameraNotice: string; quality: GraphicsLevel; rainy: boolean; hidden: boolean; paused: boolean; onCameraCycle: () => void; onQualityCycle: () => void; onToggleRain: () => void; onRecenter: () => void; onPause: () => void; onResume: () => void; onReset: () => void; onToggleGuide: () => void }

function Key({ children }: { children: string }) { return <kbd>{children}</kbd> }

export default function DrivingHUD({ speed, cameraMode, cameraNotice, quality, rainy, hidden, paused, onCameraCycle, onQualityCycle, onToggleRain, onRecenter, onPause, onResume, onReset, onToggleGuide }: Props) {
  return <div className="interface">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">OR</span><span>OPEN ROAD<small>CITY DRIVER</small></span></div>
      <div className="location"><span className="live-dot" /> FREE ROAM <i> / </i> DOWNTOWN DISTRICT</div>
      <button className="icon-button" onClick={onPause} aria-label={paused ? 'Resume game' : 'Pause game'}>{paused ? '▶' : 'Ⅱ'}</button>
    </header>
    <div className="camera-pill">
      <button className="camera-mode-button" onClick={onCameraCycle} aria-label={`Camera mode ${cameraConfig[cameraMode].label}; switch camera` }>
        <span className="camera-icon">◉</span> CAMERA <b>{cameraConfig[cameraMode].label}</b><span className="change-hint">C</span>
      </button>
      {cameraMode !== 'cockpit' && <button className="camera-recenter" onClick={onRecenter} aria-label="Recenter camera">CENTER</button>}
    </div>
    {cameraNotice && <div className="camera-toast" role="status">CAMERA · {cameraNotice}</div>}
    <div className="settings-pill" aria-label="Graphics and weather settings">
      <button onClick={onQualityCycle} aria-label={`Graphics quality ${quality}; cycle quality`}>GRAPHICS <b>{quality.toUpperCase()}</b><kbd>G</kbd></button>
      <button onClick={onToggleRain} aria-label={rainy ? 'Turn rain off' : 'Turn rain on'}>WEATHER <b className={rainy ? 'weather-active' : ''}>{rainy ? 'RAIN' : 'CLEAR'}</b><kbd>T</kbd></button>
    </div>
    {!hidden && <aside className="controls-card">
      <div className="card-heading">DRIVING <span>CONTROLS</span><button onClick={onToggleGuide} aria-label="Hide controls">×</button></div>
      <div className="control-row"><span>STEER</span><div><Key>A</Key><Key>D</Key></div></div>
      <div className="control-row"><span>THROTTLE</span><Key>W</Key></div>
      <div className="control-row"><span>BRAKE / REVERSE</span><Key>S</Key></div>
      <div className="control-row"><span>HANDBRAKE</span><Key>SPACE</Key></div>
      <div className="control-row"><span>BOOST</span><Key>SHIFT</Key></div>
      <div className="control-row muted"><span>CAMERA / QUALITY / WEATHER</span><div><Key>C</Key><Key>G</Key><Key>T</Key></div></div>
      <div className="control-row muted"><span>RESET / PAUSE</span><div><Key>R</Key><Key>ESC</Key></div></div>
      <div className="card-footer"><span className="signal-bars"><i /><i /><i /></span> SYSTEMS NOMINAL <button onClick={onToggleGuide}>HIDE <span>H</span></button></div>
    </aside>}
    {hidden && <button className="show-controls" onClick={onToggleGuide}>CONTROLS <Key>H</Key></button>}
    <div className="speed-panel">
      <div className="speed-label">GROUND SPEED <span>KM/H</span></div>
      <div className="speed-value">{Math.round(speed).toString().padStart(3, '0')}<small>km/h</small></div>
      <div className="speed-track"><span style={{ width: `${Math.min(100, speed / 2.2)}%` }} /></div>
      <div className="speed-meta"><span>SPORT</span><span>{speed > 2 ? 'DRIVE' : 'IDLE'}</span></div>
    </div>
    {paused && <div className="pause-shade"><section className="pause-card">
      <div className="eyebrow">SESSION PAUSED <span>●</span></div><h1>Take a<br /><em>breather.</em></h1><p>Your car is waiting right where you left it.</p>
      <button className="primary-button" onClick={onResume}>RESUME DRIVE <span>↗</span></button>
      <button className="secondary-button" onClick={onReset}>RESET VEHICLE <span>↺</span></button>
      <div className="pause-note"><span>WASD</span> to drive <i>·</i> <span>SPACE</span> handbrake <i>·</i> <span>ESC</span> resume</div>
    </section></div>}
    <div className="bottom-left"><span>◈</span> VEHICLE CONDITION <b><i /></b> READY</div>
    <div className="bottom-right">BUILD <b>0.1.0</b><span>·</span> WEBGL <b>ACTIVE</b></div>
  </div>
}
