// App-owned visual tokens; do not alter upstream liquid-glass files.
export const prismOptics = {
  refraction: 0.88, bendDepth: 0.78, dispersion: 0.055,
  clearBlur: 0.35, clearBlurEdge: 1.05, rim: 0.85, rimWidth: 0.9,
  bevel: 0.85, reflection: 0.52, fresnel: 0.82, inner: 0.75,
  caustic: 0.60, mirror: 0.48, shadow: 0.75, shadowSoftness: 1.12,
  dark: { tint: 0.12 },
} as const

// Override the intentionally frosted, unlit defaults of expandable panels.
export const panelPrismOptics = {
  ...prismOptics, bendMode: 'edge', bendCurve: 1.2, frame: false,
  light: 1, cursorLight: true, pointerLight: true,
  frostMix: 0, frostEdge: 1, saturation: 1,
  borderAlpha: 0, outlineAlpha: 0,
  dark: { tint: 0.14, borderAlpha: 0, outlineAlpha: 0 },
} as const

// The dedicated drawer is a single optical surface, with stable readable content above it.
export const menuPrismOptics = { ...panelPrismOptics, refraction: 0.58, bendDepth: 0.65, dispersion: 0.035, reflection: 0.38, mirror: 0.32, cursorLight: false, pointerLight: false } as const
