import { useCallback, useEffect, useRef, useState } from 'react'
import type { VehicleTelemetry } from '../telemetry'

export type AudioPreferences = { master: number; engine: number; effects: number; environment: number; muted: boolean }
type AudioRig = {
  context: AudioContext
  master: GainNode
  engine: GainNode
  engineFilter: BiquadFilterNode
  engineOscillators: OscillatorNode[]
  tire: GainNode
  ambience: GainNode
  noiseSources: AudioBufferSourceNode[]
  lastGear: number
  lastCollision: number
}

function makeNoise(context: AudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * 0.45
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true
  return source
}

export function useDrivingAudio(telemetry: VehicleTelemetry, prefs: AudioPreferences, paused: boolean) {
  const [enabled, setEnabled] = useState(false)
  const rig = useRef<AudioRig | null>(null)

  const enableAudio = useCallback(async () => {
    if (!rig.current) {
      const context = new AudioContext()
      const master = context.createGain()
      const engine = context.createGain()
      const engineFilter = context.createBiquadFilter()
      engineFilter.type = 'lowpass'
      const engineOscillators = [context.createOscillator(), context.createOscillator()]
      engineOscillators[0].type = 'sawtooth'
      engineOscillators[1].type = 'triangle'
      engineOscillators[1].detune.value = 7
      engineOscillators.forEach(oscillator => { oscillator.connect(engineFilter); oscillator.start() })
      engineFilter.connect(engine).connect(master)

      const tire = context.createGain()
      const tireFilter = context.createBiquadFilter()
      tireFilter.type = 'bandpass'
      tireFilter.frequency.value = 1550
      tireFilter.Q.value = 0.7
      const tireNoise = makeNoise(context)
      tireNoise.connect(tireFilter).connect(tire).connect(master)
      tireNoise.start()

      const ambience = context.createGain()
      const ambienceFilter = context.createBiquadFilter()
      ambienceFilter.type = 'lowpass'
      ambienceFilter.frequency.value = 240
      const ambienceNoise = makeNoise(context)
      ambienceNoise.connect(ambienceFilter).connect(ambience).connect(master)
      ambienceNoise.start()
      master.connect(context.destination)
      rig.current = { context, master, engine, engineFilter, engineOscillators, tire, ambience, noiseSources: [tireNoise, ambienceNoise], lastGear: telemetry.gear, lastCollision: telemetry.collisionSerial }
    }
    await rig.current.context.resume()
    setEnabled(true)
  }, [telemetry.collisionSerial, telemetry.gear])

  useEffect(() => {
    const audio = rig.current
    if (!audio) return
    const { context } = audio
    if (paused) { void context.suspend(); return }
    if (context.state === 'suspended') void context.resume()
    const now = context.currentTime
    const rpm = Math.max(800, Math.min(7000, telemetry.rpm))
    const fundamental = 35 + rpm * 0.038
    audio.engineOscillators[0].frequency.setTargetAtTime(fundamental, now, 0.08)
    audio.engineOscillators[1].frequency.setTargetAtTime(fundamental * 1.51, now, 0.08)
    audio.engineFilter.frequency.setTargetAtTime(260 + rpm * 0.21, now, 0.11)
    audio.master.gain.setTargetAtTime(prefs.muted ? 0 : prefs.master, now, 0.06)
    audio.engine.gain.setTargetAtTime(prefs.engine * (telemetry.boost ? 0.22 : 0.16), now, 0.08)
    const tireLevel = Math.max(telemetry.drifting * 0.19, telemetry.braking ? 0.025 : 0, telemetry.handbrake && telemetry.speed > 12 ? 0.05 : 0)
    audio.tire.gain.setTargetAtTime(prefs.effects * tireLevel, now, 0.06)
    audio.ambience.gain.setTargetAtTime(prefs.environment * 0.013, now, 0.25)

    if (telemetry.gear !== audio.lastGear) {
      audio.lastGear = telemetry.gear
      if (telemetry.gear > 0 && telemetry.speed > 8) {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(340, now)
        oscillator.frequency.exponentialRampToValueAtTime(180, now + 0.12)
        gain.gain.setValueAtTime(prefs.muted ? 0 : prefs.master * prefs.effects * 0.12, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13)
        oscillator.connect(gain).connect(context.destination)
        oscillator.start(now)
        oscillator.stop(now + 0.14)
      }
    }
    if (telemetry.collisionSerial !== audio.lastCollision) {
      audio.lastCollision = telemetry.collisionSerial
      const source = makeNoise(context)
      const filter = context.createBiquadFilter()
      const gain = context.createGain()
      filter.type = 'lowpass'
      filter.frequency.value = 580
      gain.gain.setValueAtTime(prefs.muted ? 0 : prefs.master * prefs.effects * 0.23, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      source.connect(filter).connect(gain).connect(context.destination)
      source.start(now)
      source.stop(now + 0.24)
    }
  }, [paused, prefs, telemetry])

  useEffect(() => () => {
    const audio = rig.current
    if (!audio) return
    audio.noiseSources.forEach(source => { try { source.stop() } catch { /* already stopped */ } })
    audio.engineOscillators.forEach(source => { try { source.stop() } catch { /* already stopped */ } })
    void audio.context.close()
    rig.current = null
  }, [])

  return { enabled, enableAudio }
}
