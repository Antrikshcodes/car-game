export const cityConfig = {
  bounds: { halfWidth: 174, halfDepth: 150 },
  road: { halfWidth: 150, halfDepth: 126, spacing: 60, localWidth: 12, avenueWidth: 18 },
  streetsX: [-150, -90, -30, 30, 90, 150],
  streetsZ: [-126, -66, -6, 54, 114],
  blockCenters: [-120, -60, 0, 60, 120],
  colors: {
    asphalt: '#292e30',
    sidewalk: '#a8a69c',
    curb: '#c2beb0',
    lane: '#e3d7ae',
    land: '#737a6d',
    water: '#59818b',
  },
} as const
