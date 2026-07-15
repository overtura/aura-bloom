import { describe, expect, it } from 'vitest'
import { cosineSimilarity, moodFromEmbedding } from '../../src/ai/semantic'

const pole = { negative: [-1, 0], positive: [1, 0] }
const centroidData = {
  version: 'test',
  model: 'mock',
  revision: 'test',
  dimensions: 2,
  centroids: {
    valence: pole,
    arousal: pole,
    openness: pole,
    direction: pole,
    softness: pole,
  },
}

describe('semantic mapping', () => {
  it('calculates bounded cosine similarity', () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBe(1)
    expect(cosineSimilarity([1, 0], [-1, 0])).toBe(-1)
    expect(cosineSimilarity([Number.NaN], [1])).toBe(0)
    expect(cosineSimilarity([], [])).toBe(0)
  })

  it('maps every axis into -1..1 without NaN', () => {
    const mood = moodFromEmbedding([1, 0], centroidData)
    expect(Object.values(mood)).toHaveLength(5)
    for (const score of Object.values(mood)) {
      expect(Number.isFinite(score)).toBe(true)
      expect(score).toBeGreaterThanOrEqual(-1)
      expect(score).toBeLessThanOrEqual(1)
    }
  })

  it('returns a neutral fallback for incompatible dimensions', () => {
    expect(moodFromEmbedding([1, 2, 3], centroidData)).toEqual({
      valence: 0,
      arousal: 0,
      openness: 0,
      direction: 0,
      softness: 0,
    })
  })
})
