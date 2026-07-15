import type { ModelDevice } from '../ai/model'
import type { AuraScenePlan, MoodVector } from '../aura/types'

export type AuraResult = {
  input: string
  mood: MoodVector
  plan: AuraScenePlan
  name: string
  device: ModelDevice
}

export type AppState =
  | { status: 'idle' }
  | { status: 'model-downloading'; progress: number }
  | { status: 'model-ready'; device: ModelDevice }
  | { status: 'analyzing' }
  | { status: 'rendering'; result: AuraResult }
  | { status: 'complete'; result: AuraResult }
  | { status: 'unsupported'; message: string }
  | { status: 'error'; message: string }

export function isBusy(state: AppState): boolean {
  return ['model-downloading', 'model-ready', 'analyzing', 'rendering'].includes(state.status)
}
