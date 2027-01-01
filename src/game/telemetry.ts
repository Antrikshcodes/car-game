export type VehicleTelemetry = {
  speed: number
  rpm: number
  gear: number
  handbrake: boolean
  boost: boolean
  drifting: number
  braking: boolean
  x: number
  z: number
  yaw: number
  collisionSerial: number
}

export const idleTelemetry: VehicleTelemetry = {
  speed: 0,
  rpm: 900,
  gear: 1,
  handbrake: false,
  boost: false,
  drifting: 0,
  braking: false,
  x: -30,
  z: 0,
  yaw: 0,
  collisionSerial: 0,
}
