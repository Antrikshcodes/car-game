import { cameraConfig, type CameraMode } from '../Camera/cameraConfig'
import type { GraphicsLevel } from '../../game/config/graphicsConfig'
import type { AudioPreferences } from '../../game/audio/useDrivingAudio'
import type { VehicleTelemetry } from '../../game/telemetry'
import Minimap from './Minimap'

type VolumeKey = 'master' | 'engine' | 'effects' | 'environment'
type Props = {
  telemetry: VehicleTelemetry; cameraMode: CameraMode; cameraNotice: string; quality: GraphicsLevel; rainy: boolean
  audioEnabled: boolean; audioPrefs: AudioPreferences; hidden: boolean; paused: boolean; started: boolean
  sceneRequested: boolean; sceneReady: boolean; sceneError: boolean
  settingsOpen: boolean; fullscreen: boolean
  onCameraCycle: () => void; onQualityCycle: () => void; onSelectQuality: (quality: GraphicsLevel) => void
  onToggleRain: () => void; onRecenter: () => void; onPause: () => void; onResume: () => void
  onReset: () => void; onStart: () => void; onRetryLoad: () => void; onToggleSettings: () => void; onToggleMute: () => void
  onEnableAudio: () => void; onSetVolume: (key: VolumeKey, value: number) => void
  onToggleGuide: () => void; onToggleFullscreen: () => void
}

function Key({ children }: { children: string }) { return <kbd>{children}</kbd> }
function gearName(gear: number) { return gear < 0 ? 'R' : gear === 0 ? 'N' : String(gear) }

function SettingsPanel({ quality, audioEnabled, audioPrefs, onSelectQuality, onToggleMute, onEnableAudio, onSetVolume, onClose }: {
  quality: GraphicsLevel; audioEnabled: boolean; audioPrefs: AudioPreferences; onSelectQuality: (quality: GraphicsLevel) => void
  onToggleMute: () => void; onEnableAudio: () => void; onSetVolume: (key: VolumeKey, value: number) => void; onClose: () => void
}) {
  const volume = (name: string, key: VolumeKey, value: number) => <label className="volume-row" key={key}><span>{name}</span><input type="range" min="0" max="1" step="0.01" value={value} onChange={event => onSetVolume(key, Number(event.target.value))} /><b>{Math.round(value * 100)}%</b></label>
  return <section className="settings-card" aria-label="Game settings">
    <div className="settings-heading"><span>DRIVING SETTINGS</span><button onClick={onClose} aria-label="Close settings">×</button></div>
    <div className="settings-section-label">GRAPHICS QUALITY</div>
    <div className="quality-options">{(['low', 'medium', 'high'] as const).map(option => <button className={quality === option ? 'selected' : ''} key={option} onClick={() => onSelectQuality(option)}>{option.toUpperCase()}</button>)}</div>
    <div className="settings-section-label audio-section-heading">AUDIO MIX</div>
    {!audioEnabled && <button className="enable-audio-button" onClick={onEnableAudio}>ENABLE AUDIO</button>}
    {volume('MASTER', 'master', audioPrefs.master)}
    {volume('ENGINE', 'engine', audioPrefs.engine)}
    {volume('EFFECTS', 'effects', audioPrefs.effects)}
    {volume('ENVIRONMENT', 'environment', audioPrefs.environment)}
    <button className="settings-mute" onClick={onToggleMute}>{audioPrefs.muted ? 'UNMUTE AUDIO' : 'MUTE AUDIO'}</button>
    <div className="settings-section-label controls-section-heading">CONTROLS</div>
    <div className="settings-controls"><span>STEER <Key>A</Key><Key>D</Key></span><span>DRIVE <Key>W</Key><Key>S</Key></span><span>HANDBRAKE <Key>SPACE</Key></span><span>BOOST <Key>SHIFT</Key></span><span>CAMERA <Key>C</Key></span><span>RESET <Key>R</Key></span></div>
  </section>
}

export default function DrivingHUD(props: Props) {
  const { telemetry, cameraMode, cameraNotice, quality, rainy, audioEnabled, audioPrefs, hidden, paused, started, sceneRequested, sceneReady, sceneError, settingsOpen, fullscreen } = props
  return <div className="interface">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">OR</span><span>OPEN ROAD<small>CITY DRIVER</small></span></div>
      <div className="location"><span className="live-dot" /> FREE ROAM <i> / </i> DOWNTOWN DISTRICT</div>
      <div className="header-actions">
        <button className={`audio-status ${audioPrefs.muted ? 'muted-audio' : ''}`} onClick={props.onToggleMute} aria-label={audioPrefs.muted ? 'Unmute audio' : 'Mute audio'}>{audioEnabled ? (audioPrefs.muted ? 'AUDIO OFF' : 'AUDIO ON') : 'AUDIO LOCKED'}</button>
        <button className="icon-button" onClick={props.onToggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}>{fullscreen ? '⛶' : '⛶'}</button>
        {started && <button className="icon-button" onClick={paused ? props.onResume : props.onPause} aria-label={paused ? 'Resume game' : 'Pause game'}>{paused ? '▶' : 'Ⅱ'}</button>}
      </div>
    </header>

    {started && <>
      <div className="camera-pill">
        <button className="camera-mode-button" onClick={props.onCameraCycle} aria-label={`Camera mode ${cameraConfig[cameraMode].label}; switch camera`}>
          <span className="camera-icon">◉</span> CAMERA <b>{cameraConfig[cameraMode].label}</b><span className="change-hint">C</span>
        </button>
        {cameraMode !== 'cockpit' && <button className="camera-recenter" onClick={props.onRecenter} aria-label="Recenter camera">CENTER</button>}
      </div>
      {cameraNotice && <div className="camera-toast" role="status">CAMERA · {cameraNotice}</div>}
      <div className="settings-pill" aria-label="Graphics and weather settings">
        <button onClick={props.onQualityCycle} aria-label={`Graphics quality ${quality}; cycle quality`}>GRAPHICS <b>{quality.toUpperCase()}</b><kbd>G</kbd></button>
        <button onClick={props.onToggleRain} aria-label={rainy ? 'Turn rain off' : 'Turn rain on'}>WEATHER <b className={rainy ? 'weather-active' : ''}>{rainy ? 'RAIN' : 'CLEAR'}</b><kbd>T</kbd></button>
      </div>
      <Minimap telemetry={telemetry} />
      {!hidden && <aside className="controls-card">
        <div className="card-heading">DRIVING <span>CONTROLS</span><button onClick={props.onToggleGuide} aria-label="Hide controls">×</button></div>
        <div className="control-row"><span>STEER</span><div><Key>A</Key><Key>D</Key></div></div>
        <div className="control-row"><span>THROTTLE</span><Key>W</Key></div>
        <div className="control-row"><span>BRAKE / REVERSE</span><Key>S</Key></div>
        <div className="control-row"><span>HANDBRAKE</span><Key>SPACE</Key></div>
        <div className="control-row"><span>BOOST</span><Key>SHIFT</Key></div>
        <div className="control-row muted"><span>CAMERA / QUALITY / WEATHER</span><div><Key>C</Key><Key>G</Key><Key>T</Key></div></div>
        <div className="control-row muted"><span>RESET / PAUSE</span><div><Key>R</Key><Key>ESC</Key></div></div>
        <div className="card-footer"><span className="signal-bars"><i /><i /><i /></span> SYSTEMS NOMINAL <button onClick={props.onToggleGuide}>HIDE <span>H</span></button></div>
      </aside>}
      {hidden && <button className="show-controls" onClick={props.onToggleGuide}>CONTROLS <Key>H</Key></button>}
      <section className="telemetry-panel" aria-label="Vehicle telemetry">
        <div className="gear-block"><span>GEAR</span><b key={`${telemetry.gear}`} className="gear-value">{gearName(telemetry.gear)}</b></div>
        <div className="rpm-block"><div className="rpm-label"><span>ENGINE RPM</span><b>{Math.round(telemetry.rpm).toLocaleString()}</b></div><div className="rpm-track"><i className={telemetry.rpm > 6100 ? 'in-redline' : ''} style={{ width: `${Math.min(100, telemetry.rpm / 70)}%` }} /></div><div className="rpm-range"><span>0</span><span>REDLINE</span><span>7K</span></div></div>
        <div className="status-lights"><span className={telemetry.handbrake ? 'status-on' : ''}>PARK</span><span className={telemetry.boost ? 'status-on boost-on' : ''}>BOOST</span><span className="engine-running">ENGINE ON</span></div>
      </section>
      <div className="speed-panel">
        <div className="speed-label">GROUND SPEED <span>KM/H</span></div>
        <div className="speed-value">{Math.round(telemetry.speed).toString().padStart(3, '0')}<small>km/h</small></div>
        <div className="speed-track"><span style={{ width: `${Math.min(100, telemetry.speed / 2.2)}%` }} /></div>
        <div className="speed-meta"><span>SPORT</span><span>{telemetry.speed > 2 ? 'DRIVE' : 'IDLE'}</span></div>
      </div>
      <div className="bottom-left"><span>◈</span> VEHICLE CONDITION <b><i /></b> READY</div>
      <div className="bottom-right">BUILD <b>0.1.0</b><span>·</span> WEBGL <b>ACTIVE</b></div>
    </>}

    {!started && <div className="start-shade"><section className="start-card">
      <div className="eyebrow">COASTAL DISTRICT <span>●</span></div><h1>OPEN<br /><em>ROAD</em></h1><p>Take the long way through the city.</p>
      <div className="start-controls"><span><Key>W</Key><Key>A</Key><Key>S</Key><Key>D</Key> DRIVE</span><span><Key>SPACE</Key> HANDBRAKE</span><span><Key>C</Key> CAMERA</span></div>
      {!sceneRequested && <button className="primary-button" onClick={props.onStart}>START DRIVING <span>↗</span></button>}
      {sceneRequested && !sceneReady && !sceneError && <button className="primary-button" disabled>PREPARING DRIVE <span className="loading-dots">···</span></button>}
      {sceneError && <><div className="load-error">The driving world did not finish loading.</div><button className="primary-button" onClick={props.onRetryLoad}>RELOAD GAME <span>↻</span></button></>}
      <div className="start-note">{sceneRequested && !sceneReady && !sceneError ? 'INITIALIZING RENDERER AND PHYSICS' : 'AUDIO ENABLES WITH YOUR FIRST DRIVE'}</div>
      <button className="start-fullscreen" onClick={props.onToggleFullscreen}>{fullscreen ? 'EXIT FULL SCREEN' : 'ENTER FULL SCREEN'}</button>
    </section></div>}

    {started && paused && <div className="pause-shade"><section className={`pause-card ${settingsOpen ? 'pause-settings-open' : ''}`}>
      <div className="eyebrow">SESSION PAUSED <span>●</span></div>
      <h1>{settingsOpen ? <>Fine<br /><em>tuning.</em></> : <>Take a<br /><em>breather.</em></>}</h1>
      {!settingsOpen && <><p>Your car is waiting right where you left it.</p><button className="primary-button" onClick={props.onResume}>RESUME DRIVE <span>↗</span></button><button className="secondary-button" onClick={props.onReset}>RESTART VEHICLE <span>↺</span></button><button className="secondary-button" onClick={props.onToggleSettings}>SETTINGS <span>⚙</span></button><div className="pause-note"><span>WASD</span> drive <i>·</i> <span>SPACE</span> handbrake <i>·</i> <span>ESC</span> resume</div></>}
      {settingsOpen && <SettingsPanel quality={quality} audioEnabled={audioEnabled} audioPrefs={audioPrefs} onSelectQuality={props.onSelectQuality} onToggleMute={props.onToggleMute} onEnableAudio={props.onEnableAudio} onSetVolume={props.onSetVolume} onClose={props.onToggleSettings} />}
    </section></div>}
  </div>
}
