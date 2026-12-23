// App-owned visual tokens; do not alter upstream liquid-glass files.
export const prismOptics = {
  refraction: 1.35, bendDepth: 1.15, dispersion: 0.12,
  clearBlur: 0.2, clearBlurEdge: 1.7, rim: 1.2, rimWidth: 1.12,
  bevel: 1.25, reflection: 1.25, fresnel: 1.2, inner: 1.15,
  caustic: 1.1, mirror: 1.2, shadow: 1.1, shadowSoftness: 1.05,
  dark: { tint: 0.16 },
} as const

// Override the intentionally frosted, unlit defaults of expandable panels.
export const panelPrismOptics = {
  ...prismOptics, bendMode: 'edge', bendCurve: 1.6, frame: false,
  light: 1, cursorLight: true, pointerLight: true,
  frostMix: 0, frostEdge: 1, saturation: 1,
  borderAlpha: 0, outlineAlpha: 0,
  dark: { tint: 0.20, borderAlpha: 0, outlineAlpha: 0 },
} as const
