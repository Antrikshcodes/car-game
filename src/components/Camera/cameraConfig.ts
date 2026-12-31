export const cameraModes = ['standard', 'close', 'wide', 'cockpit'] as const
export type CameraMode = (typeof cameraModes)[number]

export const cameraConfig: Record<CameraMode, { label: string; distance: number; height: number; fov: number; followSpeed: number }> = {
  standard: { label: 'STANDARD', distance: 8.6, height: 4.65, fov: 62, followSpeed: 4.6 },
  close: { label: 'CLOSE CHASE', distance: 5.4, height: 3.25, fov: 68, followSpeed: 6.3 },
  wide: { label: 'WIDE CHASE', distance: 13.2, height: 6.5, fov: 67, followSpeed: 3.8 },
  cockpit: { label: 'COCKPIT', distance: 0.3, height: 0.72, fov: 76, followSpeed: 8.5 },
}

export const cameraTuning = {
  mouseSensitivity: 0.006,
  minPitch: -0.12,
  maxPitch: 0.32,
  collisionPadding: 0.65,
  collisionUpdateInterval: 0.075,
  collisionRestoreSpeed: 2.7,
  speedDistanceGain: 2.2,
  speedFovGain: 3.2,
  accelerationLag: 0.00065,
  maxAccelerationLag: 0.24,
  cornerRoll: 0.028,
} as const
