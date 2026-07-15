import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { env, pipeline } from '@huggingface/transformers'

const model = 'Xenova/multilingual-e5-small'
const revision = '761b726dd34fb83930e26aab4e9ac3899aa1fa78'
env.cacheDir = resolve('node_modules/.cache/transformers')
const anchors = JSON.parse(await readFile(new URL('./anchors.json', import.meta.url), 'utf8'))
const extractor = await pipeline('feature-extraction', model, { dtype: 'q8', revision })

function centroid(vectors) {
  const average = new Array(vectors[0].length).fill(0)
  for (const vector of vectors) {
    vector.forEach((value, index) => {
      average[index] += value / vectors.length
    })
  }
  const magnitude = Math.hypot(...average) || 1
  return average.map((value) => Math.round((value / magnitude) * 100_000_000) / 100_000_000)
}

const centroids = {}
for (const [axis, poles] of Object.entries(anchors)) {
  centroids[axis] = {}
  for (const [pole, sentences] of Object.entries(poles)) {
    const output = await extractor(
      sentences.map((sentence) => `passage: ${sentence}`),
      { pooling: 'mean', normalize: true },
    )
    centroids[axis][pole] = centroid(output.tolist())
    process.stdout.write(`generated ${axis}.${pole}\n`)
  }
}

const data = {
  version: 'aura-bloom-semantic-v1',
  model,
  revision,
  dimensions: centroids.valence.positive.length,
  centroids,
}
await writeFile(
  new URL('../src/ai/centroids.json', import.meta.url),
  `${JSON.stringify(data, null, 2)}\n`,
  'utf8',
)
await extractor.dispose()
