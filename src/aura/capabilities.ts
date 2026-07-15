import type { RenderQuality } from './types'

export function recommendedQuality(): RenderQuality {
  const hardware = navigator as Navigator & { deviceMemory?: number }
  if (
    window.innerWidth < 640 ||
    navigator.hardwareConcurrency <= 4 ||
    (hardware.deviceMemory ?? 8) <= 4
  ) {
    return 'low'
  }
  return window.innerWidth > 1280 ? 'high' : 'medium'
}

export function isWebGlSupported(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}
