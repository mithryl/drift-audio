/**
 * Orb and glow color stops, centralized so the canvas visualizer and the play
 * control share one steel-blue palette (aligned with the --color-accent token).
 * RGB triples, for interpolating alpha inside rgba().
 */
export const ORB = {
  core: '205, 222, 250',
  mid: '150, 180, 225',
  glow: '120, 150, 205',
  glowDeep: '90, 120, 175',
  ring: '140, 170, 215',
  breath: '140, 170, 220',
} as const
