import * as THREE from 'three'
import { createSeededRandom, hashText } from '../scenePlan'
import type { AuraScenePlan } from '../types'
import { createRibbonGeometry } from './ribbonGeometry'

export type AuraColors = {
  background: number
  primary: number
  secondary: number
  core: number
}

type PartMotion = 'breathe' | 'shard' | 'orbit' | 'wave' | 'still'

export type AuraFormPart = {
  mesh: THREE.Mesh
  baseScale: THREE.Vector3
  basePosition: THREE.Vector3
  baseRotation: THREE.Euler
  phase: number
  motion: PartMotion
}

function addPart(
  group: THREE.Group,
  parts: AuraFormPart[],
  mesh: THREE.Mesh,
  phase: number,
  motion: PartMotion,
): void {
  group.add(mesh)
  parts.push({
    mesh,
    baseScale: mesh.scale.clone(),
    basePosition: mesh.position.clone(),
    baseRotation: mesh.rotation.clone(),
    phase,
    motion,
  })
}

function physicalMaterial(
  colors: AuraColors,
  plan: AuraScenePlan,
  overrides: THREE.MeshPhysicalMaterialParameters = {},
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: colors.primary,
    emissive: colors.secondary,
    emissiveIntensity: 0.14 + plan.atmosphere.bloomStrength * 0.4,
    roughness: 0.35 + plan.flower.sharpness * 0.22,
    metalness: 0.12,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    ...overrides,
  })
}

function addLotus(
  group: THREE.Group,
  parts: AuraFormPart[],
  plan: AuraScenePlan,
  colors: AuraColors,
  segments: number,
  random: () => number,
): void {
  const geometry = new THREE.SphereGeometry(0.64, segments, Math.max(8, segments / 2))
  const layers = [
    { count: plan.flower.petalCount, radius: 0.7, scale: 1, z: -0.08 },
    {
      count: Math.max(5, Math.round(plan.flower.petalCount * 0.62)),
      radius: 0.38,
      scale: 0.64,
      z: 0.22,
    },
  ]
  for (const [layerIndex, layer] of layers.entries()) {
    const material = physicalMaterial(colors, plan, {
      color: layerIndex === 0 ? colors.primary : colors.secondary,
      opacity: layerIndex === 0 ? 0.78 : 0.7,
    })
    for (let index = 0; index < layer.count; index += 1) {
      const angle = (index / layer.count) * Math.PI * 2 + layerIndex * 0.28
      const mesh = new THREE.Mesh(geometry, material)
      const length = plan.flower.radius * layer.scale * (0.82 + random() * 0.16)
      const width = (0.33 + (1 - plan.flower.sharpness) * 0.24) * layer.scale
      mesh.scale.set(width, length, 0.18 * layer.scale)
      mesh.position.set(Math.cos(angle) * layer.radius, Math.sin(angle) * layer.radius, layer.z)
      mesh.rotation.set(0.28 + plan.flower.openness * 0.6, 0, angle - Math.PI / 2)
      addPart(group, parts, mesh, angle, 'breathe')
    }
  }
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.48, 2),
    physicalMaterial(colors, plan, { color: colors.core, emissive: colors.primary, opacity: 1 }),
  )
  addPart(group, parts, core, 0, 'breathe')
}

function addCrystal(
  group: THREE.Group,
  parts: AuraFormPart[],
  plan: AuraScenePlan,
  colors: AuraColors,
  random: () => number,
): void {
  const count = Math.max(6, Math.round(plan.flower.petalCount * 0.72))
  const geometry = new THREE.ConeGeometry(0.48, 1.8, 5, 1)
  const material = physicalMaterial(colors, plan, {
    metalness: 0.7,
    roughness: 0.2,
    opacity: 0.9,
  })
  for (let index = 0; index < count; index += 1) {
    const spread = count === 1 ? 0 : index / (count - 1) - 0.5
    const mesh = new THREE.Mesh(geometry, material)
    const height = 0.65 + random() * 0.65 + (1 - Math.abs(spread)) * 0.45
    const width = 0.34 + random() * 0.22
    mesh.scale.set(width, height, width)
    mesh.position.set(
      spread * 2.8 + (random() - 0.5) * 0.24,
      -0.55 + height * 0.32,
      (random() - 0.5) * 0.5,
    )
    mesh.rotation.set((random() - 0.5) * 0.18, (random() - 0.5) * 0.35, -spread * 0.62)
    addPart(group, parts, mesh, index * 0.7, 'shard')
  }
  const base = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.72, 0),
    physicalMaterial(colors, plan, { color: colors.secondary, metalness: 0.78, opacity: 0.95 }),
  )
  base.position.y = -0.68
  base.scale.set(1.45, 0.48, 0.76)
  addPart(group, parts, base, 0, 'still')
}

function addNebula(
  group: THREE.Group,
  parts: AuraFormPart[],
  plan: AuraScenePlan,
  colors: AuraColors,
  segments: number,
  random: () => number,
): void {
  const nodesPerArm = Math.max(9, Math.round(plan.flower.petalCount * 0.78))
  const geometry = new THREE.IcosahedronGeometry(0.25, 1)
  const material = physicalMaterial(colors, plan, {
    roughness: 0.18,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  for (let arm = 0; arm < 2; arm += 1) {
    for (let index = 0; index < nodesPerArm; index += 1) {
      const progress = index / Math.max(1, nodesPerArm - 1)
      const angle = arm * Math.PI + progress * Math.PI * 3.4
      const radius = 0.2 + progress * plan.flower.radius * 0.95
      const mesh = new THREE.Mesh(geometry, material)
      const scale = 0.42 + (1 - progress) * 0.74 + random() * 0.26
      mesh.scale.setScalar(scale)
      mesh.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.58,
        (random() - 0.5) * 0.72,
      )
      addPart(group, parts, mesh, angle, 'orbit')
    }
  }
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: colors.secondary,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  for (let index = 0; index < 2; index += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1 + index * 0.3, 0.025, 6, segments * 2),
      ringMaterial,
    )
    ring.rotation.set(0.95 + index * 0.28, 0.22 - index * 0.4, index * 0.6)
    ring.scale.y = 0.62
    addPart(group, parts, ring, index * Math.PI, 'orbit')
  }
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, segments, Math.max(8, segments / 2)),
    physicalMaterial(colors, plan, { color: colors.core, emissive: colors.primary, opacity: 1 }),
  )
  addPart(group, parts, core, 0, 'breathe')
}

function addRibbon(
  group: THREE.Group,
  parts: AuraFormPart[],
  plan: AuraScenePlan,
  colors: AuraColors,
  segments: number,
): void {
  for (let band = 0; band < 3; band += 1) {
    const phase = (band * (Math.PI * 2)) / 3
    const points = Array.from({ length: 7 }, (_, index) => {
      const progress = index / 6
      return new THREE.Vector3(
        (progress - 0.5) * plan.flower.radius * 2.2,
        Math.sin(progress * Math.PI * 2 + phase) * (0.48 + band * 0.07) + (band - 1) * 0.16,
        Math.cos(progress * Math.PI * 1.5 + phase) * 0.34,
      )
    })
    const curve = new THREE.CatmullRomCurve3(points)
    const geometry = createRibbonGeometry(
      curve,
      0.13 + (1 - plan.flower.sharpness) * 0.08,
      segments * 3,
    )
    const material = physicalMaterial(colors, plan, {
      color: band === 1 ? colors.secondary : colors.primary,
      roughness: 0.26,
      opacity: 0.68,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.z = (band - 1) * 0.12
    addPart(group, parts, mesh, phase, 'wave')
  }
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.34, 0.075, Math.max(48, segments * 3), 8, 2, 3),
    physicalMaterial(colors, plan, { color: colors.core, emissive: colors.primary, opacity: 0.9 }),
  )
  addPart(group, parts, knot, 0, 'wave')
}

export function createAuraForm(
  group: THREE.Group,
  plan: AuraScenePlan,
  colors: AuraColors,
  segments: number,
): AuraFormPart[] {
  const parts: AuraFormPart[] = []
  const random = createSeededRandom(hashText(`${plan.seed}:${plan.variation}:form`))
  if (plan.flower.family === 'lotus') addLotus(group, parts, plan, colors, segments, random)
  if (plan.flower.family === 'crystal') addCrystal(group, parts, plan, colors, random)
  if (plan.flower.family === 'nebula') addNebula(group, parts, plan, colors, segments, random)
  if (plan.flower.family === 'ribbon') addRibbon(group, parts, plan, colors, segments)
  return parts
}
