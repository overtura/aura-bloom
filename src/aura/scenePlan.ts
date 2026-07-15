import type { AuraFamily, AuraPalette, AuraScenePlan, MoodVector } from './types'

const FAMILIES: AuraFamily[] = ['lotus', 'crystal', 'nebula', 'ribbon']
const PALETTES: AuraPalette[] = ['dawn', 'ocean', 'ember', 'violet', 'void']

export function normalizeInput(value: string): string {
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ')
}

export function hashText(value: string): number {
  let hash = 0x811c9dc5
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
  }
}

function clamp(value: number, minimum: number, maximum: number): number {
  if (!Number.isFinite(value)) return minimum
  return Math.min(maximum, Math.max(minimum, value))
}

function unit(value: number): number {
  return (clamp(value, -1, 1) + 1) / 2
}

function chooseFamily(mood: MoodVector, random: () => number): AuraFamily {
  if (mood.softness < -0.42) return 'crystal'
  if (mood.openness > 0.46 && mood.direction > 0.08) return 'nebula'
  if (mood.softness > 0.45 && mood.arousal > -0.2) return 'ribbon'
  return random() > 0.84 ? 'nebula' : 'lotus'
}

function choosePalette(mood: MoodVector): AuraPalette {
  if (mood.valence < -0.5) return 'void'
  if (mood.valence > 0.45 && mood.softness > 0.05) return 'dawn'
  if (mood.arousal > 0.45) return 'ember'
  if (mood.openness > 0.3) return 'violet'
  return 'ocean'
}

export function createAuraScenePlan(input: string, mood: MoodVector, variation = 0): AuraScenePlan {
  const normalized = normalizeInput(input)
  const seed = hashText(normalized)
  const variationSeed = hashText(`${normalized}:${Math.max(0, Math.trunc(variation))}`)
  const random = createSeededRandom(variationSeed)
  const family = chooseFamily(mood, random)
  const palette = choosePalette(mood)
  const plan: AuraScenePlan = {
    seed,
    variation: Math.max(0, Math.trunc(variation)),
    flower: {
      family,
      petalCount: Math.round(7 + unit(mood.openness) * 7 + random() * 3),
      openness: 0.28 + unit(mood.openness) * 0.64,
      sharpness: 0.16 + unit(-mood.softness) * 0.76,
      radius: 1.15 + unit(mood.direction) * 0.82 + random() * 0.14,
    },
    motion: {
      speed: 0.12 + unit(mood.arousal) * 0.72,
      pulse: 0.08 + unit(mood.valence + mood.arousal * 0.3) * 0.4,
      turbulence: 0.04 + unit(mood.arousal - mood.softness) * 0.46,
      outwardFlow: 0.1 + unit(mood.direction) * 0.78,
      rotation: (mood.direction * 0.5 + random() - 0.5) * 0.55,
    },
    atmosphere: {
      palette,
      brightness: 0.38 + unit(mood.valence) * 0.5,
      particleDensity: 0.2 + unit(mood.openness + mood.arousal * 0.2) * 0.68,
      bloomStrength: 0.16 + unit(mood.softness + mood.valence * 0.25) * 0.62,
    },
  }
  return normalizeScenePlan(plan)
}

export function normalizeScenePlan(plan: AuraScenePlan): AuraScenePlan {
  const family = FAMILIES.includes(plan.flower.family) ? plan.flower.family : 'lotus'
  const palette = PALETTES.includes(plan.atmosphere.palette) ? plan.atmosphere.palette : 'ocean'
  const sharpness =
    family === 'crystal' ? Math.max(0.55, plan.flower.sharpness) : plan.flower.sharpness
  return {
    seed: Number.isInteger(plan.seed) ? plan.seed >>> 0 : 0,
    variation: Math.max(0, Math.trunc(plan.variation || 0)),
    flower: {
      family,
      petalCount: Math.round(clamp(plan.flower.petalCount, 6, 18)),
      openness: clamp(plan.flower.openness, 0.2, 1),
      sharpness: clamp(sharpness, 0.1, 1),
      radius: clamp(plan.flower.radius, 1, 2.2),
    },
    motion: {
      speed: clamp(plan.motion.speed, 0.08, 0.9),
      pulse: clamp(plan.motion.pulse, 0, 0.55),
      turbulence: clamp(plan.motion.turbulence, 0, 0.55),
      outwardFlow: clamp(plan.motion.outwardFlow, 0, 1),
      rotation: clamp(plan.motion.rotation, -0.6, 0.6),
    },
    atmosphere: {
      palette,
      brightness: clamp(
        palette === 'void'
          ? Math.min(plan.atmosphere.brightness, 0.65)
          : plan.atmosphere.brightness,
        0.25,
        0.95,
      ),
      particleDensity: clamp(plan.atmosphere.particleDensity, 0.1, 0.95),
      bloomStrength: clamp(plan.atmosphere.bloomStrength, 0.1, 0.85),
    },
  }
}

export function validateAuraScenePlan(value: unknown): value is AuraScenePlan {
  if (!value || typeof value !== 'object') return false
  const plan = value as AuraScenePlan
  const numbers = [
    plan.seed,
    plan.variation,
    plan.flower?.petalCount,
    plan.flower?.openness,
    plan.flower?.sharpness,
    plan.flower?.radius,
    plan.motion?.speed,
    plan.motion?.pulse,
    plan.motion?.turbulence,
    plan.motion?.outwardFlow,
    plan.motion?.rotation,
    plan.atmosphere?.brightness,
    plan.atmosphere?.particleDensity,
    plan.atmosphere?.bloomStrength,
  ]
  return (
    FAMILIES.includes(plan.flower?.family) &&
    PALETTES.includes(plan.atmosphere?.palette) &&
    numbers.every(Number.isFinite) &&
    plan.flower.petalCount >= 6 &&
    plan.flower.petalCount <= 18
  )
}

export function createAuraName(plan: AuraScenePlan): string {
  const paletteNames: Record<AuraPalette, string> = {
    dawn: '새벽빛',
    ocean: '심해',
    ember: '잔불',
    violet: '자색 안개',
    void: '검은 광물',
  }
  const familyNames: Record<AuraFamily, string> = {
    lotus: '연꽃',
    crystal: '결정화',
    nebula: '성운',
    ribbon: '유영',
  }
  const signature = (plan.seed ^ plan.variation)
    .toString(16)
    .toUpperCase()
    .padStart(8, '0')
    .slice(0, 4)
  return `${paletteNames[plan.atmosphere.palette]} ${familyNames[plan.flower.family]} · ${signature}`
}
