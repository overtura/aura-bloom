import centroidJson from './centroids.json'
import type { MoodVector } from '../aura/types'

type Axis = keyof MoodVector
type Pole = { negative: number[]; positive: number[] }
type CentroidData = {
  version: string
  model: string
  revision: string
  dimensions: number
  centroids: Record<Axis, Pole>
}

export const SEMANTIC_VERSION = centroidJson.version
export const MODEL_ID = centroidJson.model
export const MODEL_REVISION = centroidJson.revision
export const EMBEDDING_DIMENSIONS = centroidJson.dimensions
const AXES: Axis[] = ['valence', 'arousal', 'openness', 'direction', 'softness']

function clamp(value: number, minimum: number, maximum: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(maximum, Math.max(minimum, value))
}

export function cosineSimilarity(left: readonly number[], right: readonly number[]): number {
  if (left.length === 0 || left.length !== right.length) return 0
  let dot = 0
  let leftMagnitude = 0
  let rightMagnitude = 0
  for (let index = 0; index < left.length; index += 1) {
    const leftValue = Number.isFinite(left[index]) ? (left[index] ?? 0) : 0
    const rightValue = Number.isFinite(right[index]) ? (right[index] ?? 0) : 0
    dot += leftValue * rightValue
    leftMagnitude += leftValue * leftValue
    rightMagnitude += rightValue * rightValue
  }
  const denominator = Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude)
  return denominator > 0 ? clamp(dot / denominator, -1, 1) : 0
}

export function moodFromEmbedding(
  embedding: readonly number[],
  data: CentroidData = centroidJson,
): MoodVector {
  const scores = {} as MoodVector
  for (const axis of AXES) {
    const pole = data.centroids[axis]
    const difference =
      cosineSimilarity(embedding, pole.positive) - cosineSimilarity(embedding, pole.negative)
    scores[axis] = Math.round(clamp(difference * 2.75, -1, 1) * 10_000) / 10_000
  }
  return scores
}

export function hasUsableCentroids(data: CentroidData = centroidJson): boolean {
  return data.dimensions > 0 && AXES.every((axis) => data.centroids[axis].positive.length > 0)
}
