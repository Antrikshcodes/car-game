export const graphicsLevels = ['low', 'medium', 'high'] as const
export type GraphicsLevel = (typeof graphicsLevels)[number]

export const graphicsConfig: Record<GraphicsLevel, { dpr: [number, number]; shadows: boolean; shadowMapSize: number; vegetation: number; rainCount: number }> = {
  low: { dpr: [0.75, 1], shadows: false, shadowMapSize: 512, vegetation: 0.55, rainCount: 140 },
  medium: { dpr: [1, 1.25], shadows: true, shadowMapSize: 1024, vegetation: 0.8, rainCount: 280 },
  high: { dpr: [1, 1.65], shadows: true, shadowMapSize: 1536, vegetation: 1, rainCount: 420 },
}
