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

const CURATED_MODEL_CASES = [
  [
    'lotus',
    '고요한 호수에서 모든 빛이 중심으로 천천히 모인다.',
    { valence: 0.0123, arousal: -0.0811, openness: 0.0865, direction: 0.0124, softness: 0.0302 },
  ],
  [
    'crystal',
    '차갑고 날카로운 금속 조각이 단단한 긴장 속에서 맞선다.',
    { valence: -0.043, arousal: -0.0071, openness: 0.0224, direction: 0.0163, softness: -0.1203 },
  ],
  [
    'nebula',
    '끝없는 하늘로 별빛의 파동이 사방으로 힘차게 펼쳐진다.',
    { valence: 0.0106, arousal: 0.0239, openness: 0.1213, direction: 0.0922, softness: 0.0123 },
  ],
  [
    'ribbon',
    '부드러운 비단이 따뜻한 바람을 따라 유연하게 흐른다.',
    { valence: 0.0097, arousal: 0.0065, openness: 0.0143, direction: 0.0219, softness: 0.1143 },
  ],
] satisfies Array<[AuraScenePlan['flower']['family'], string, MoodVector]>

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

  it.each(CURATED_MODEL_CASES)(
    'keeps the curated %s example in its family across variations',
    (family, input, signals) => {
      const families = [0, 1, 7].map(
        (variation) => createAuraScenePlan(input, signals, variation).flower.family,
      )
      expect(families).toEqual([family, family, family])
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
