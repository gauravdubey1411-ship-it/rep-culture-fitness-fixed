// App-owned optical tuning for upstream Liquid Glass UI. No rainbow CSS, no frosted material.
export const prismOptics = {
  refraction: 0.90, bendMode: 'edge', bendDepth: 0.72, bendCurve: 1.4,
  dispersion: 0.008, clearBlur: 0, clearBlurEdge: 0, rim: 0.9, rimWidth: 0.95,
  bevel: 0.9, reflection: 0.55, fresnel: 0.9, inner: 0.8,
  caustic: 0.6, mirror: 0.45, shadow: 0.7, shadowSoftness: 1.05,
  frostMix: 0, saturation: 1, dark: { tint: 0.18 },
} as const
export const pressedPrismOptics = { ...prismOptics, dispersion: 0.045, refraction: 1.06, reflection: 0.75, cursorLight: true, pointerLight: true } as const
export const panelPrismOptics = { ...prismOptics, frame: false, light: 1, cursorLight: false, pointerLight: false, borderAlpha: 0, outlineAlpha: 0, dark: { tint: 0.22, borderAlpha: 0, outlineAlpha: 0 } } as const
export const menuPrismOptics = { ...panelPrismOptics, refraction: 0.24, bendDepth: 0.20, dispersion: 0.012, reflection: 0.35, mirror: 0.10 } as const
