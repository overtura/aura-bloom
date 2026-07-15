export type MoodVector = {
  valence: number
  arousal: number
  openness: number
  direction: number
  softness: number
}

export type AuraFamily = 'lotus' | 'crystal' | 'nebula' | 'ribbon'
export type AuraPalette = 'dawn' | 'ocean' | 'ember' | 'violet' | 'void'
export type RenderQuality = 'low' | 'medium' | 'high'

export type AuraScenePlan = {
  seed: number
  variation: number
  flower: {
    family: AuraFamily
    petalCount: number
    openness: number
    sharpness: number
    radius: number
  }
  motion: {
    speed: number
    pulse: number
    turbulence: number
    outwardFlow: number
    rotation: number
  }
  atmosphere: {
    palette: AuraPalette
    brightness: number
    particleDensity: number
    bloomStrength: number
  }
}
