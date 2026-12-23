// App-owned visual tokens; do not alter upstream liquid-glass files.
export const prismOptics = {
  refraction: 1.35, bendDepth: 1.15, dispersion: 0.12,
  clearBlur: 0.2, clearBlurEdge: 1.7, rim: 1.2, rimWidth: 1.12,
  bevel: 1.25, reflection: 1.25, fresnel: 1.2, inner: 1.15,
  caustic: 1.1, mirror: 1.2, shadow: 1.1, shadowSoftness: 1.05,
  dark: { tint: 0.16 },
} as const
