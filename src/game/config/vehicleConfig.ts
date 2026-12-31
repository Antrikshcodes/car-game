export const vehicleConfig = {
  mass: 1250,
  wheel: {
    radius: 0.34,
    restLength: 0.28,
    maxTravel: 0.16,
    connection: { x: 0.88, y: -0.18, frontZ: -1.36, rearZ: 1.36 },
    suspensionStiffness: 42,
    compressionDamping: 4.8,
    relaxationDamping: 5.8,
    maxSuspensionForce: 11500,
    frictionSlip: 3.8,
    sideGrip: 2.2,
  },
  engine: {
    rearWheelForce: 5400,
    accelerationResponse: 2.8,
    releaseResponse: 4.4,
    maxSpeed: 58,
    boostSpeed: 67,
  },
  brakes: {
    frontForce: 7200,
    rearForce: 3900,
    handbrakeForce: 5200,
    response: 7.5,
  },
  steering: {
    maxAngle: 0.58,
    highSpeedAngle: 0.19,
    response: 7.2,
    returnResponse: 5.4,
  },
  drift: {
    rearGrip: 0.43,
    smokeStartSpeed: 7,
  },
  body: {
    angularDamping: 2.7,
    linearDamping: 0.12,
    suspensionVisualBase: -0.18,
  },
} as const
