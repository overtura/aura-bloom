import { describe, expect, it } from 'vitest'
import {
  createAuraScenePlan,
  createSeededRandom,
  hashText,
  normalizeInput,
  normalizeScenePlan,
  validateAuraScenePlan,
} from '../../src/aura/scenePlan'
import type { AuraScenePlan, MoodVector } from '../../src/aura/types'

const mood: MoodVector = {
  valence: 0.38,
  arousal: -0.24,
  openness: 0.72,
  direction: 0.41,
  softness: 0.56,
}

describe('deterministic scene planning', () => {
  it('normalizes equivalent input and hashes it consistently', () => {
    expect(normalizeInput('  빛이\n  번진다  ')).toBe('빛이 번진다')
    expect(hashText(normalizeInput('빛이   번진다'))).toBe(hashText('빛이 번진다'))
  })

  it('uses one reproducible seeded random sequence', () => {
    const first = createSeededRandom(42)
    const second = createSeededRandom(42)
    expect([first(), first(), first()]).toEqual([second(), second(), second()])
  })

  it('returns the same plan for the same input and variation', () => {
    const first = createAuraScenePlan('열린 바다의 고요한 빛', mood, 2)
    const second = createAuraScenePlan('열린 바다의 고요한 빛', mood, 2)
    expect(first).toEqual(second)
    expect(first).toMatchSnapshot()
    expect(validateAuraScenePlan(first)).toBe(true)
  })

  it('changes the plan while keeping the base seed for a variation', () => {
    const first = createAuraScenePlan('열린 바다의 고요한 빛', mood, 0)
    const second = createAuraScenePlan('열린 바다의 고요한 빛', mood, 1)
    expect(second.seed).toBe(first.seed)
    expect(second.variation).toBe(1)
    expect(second).not.toEqual(first)
  })

  it.each([
    ['lotus', { valence: 0, arousal: -0.8, openness: -0.2, direction: -0.5, softness: 0 }],
    ['crystal', { valence: -0.2, arousal: 0.3, openness: 0, direction: 0, softness: -0.8 }],
    ['nebula', { valence: 0.2, arousal: 0.2, openness: 0.8, direction: 0.6, softness: 0 }],
    ['ribbon', { valence: 0.4, arousal: 0.2, openness: 0, direction: 0, softness: 0.8 }],
  ] satisfies Array<[AuraScenePlan['flower']['family'], MoodVector]>)(
    'selects the %s family from distinct visual signals',
    (family, signals) => {
      expect(createAuraScenePlan(`family-${family}`, signals).flower.family).toBe(family)
    },
  )

  it('normalizes incompatible values into a valid safe plan', () => {
    const invalid = {
      seed: Number.NaN,
      variation: -3,
      flower: { family: 'crystal', petalCount: 99, openness: -2, sharpness: 0, radius: 8 },
      motion: { speed: 9, pulse: -1, turbulence: 8, outwardFlow: 4, rotation: -7 },
      atmosphere: { palette: 'void', brightness: 9, particleDensity: -2, bloomStrength: 7 },
    } as AuraScenePlan
    const normalized = normalizeScenePlan(invalid)
    expect(validateAuraScenePlan(normalized)).toBe(true)
    expect(normalized.flower.sharpness).toBeGreaterThanOrEqual(0.55)
    expect(normalized.atmosphere.brightness).toBeLessThanOrEqual(0.65)
    expect(Object.values(normalized.motion).every(Number.isFinite)).toBe(true)
  })
})
