import * as THREE from 'three'
import { createSeededRandom, hashText } from '../scenePlan'
import type { AuraPalette, AuraScenePlan, RenderQuality } from '../types'
import { createAuraForm, type AuraColors, type AuraFormPart } from './auraForms'

const PALETTES: Record<AuraPalette, AuraColors> = {
  dawn: { background: 0x100d0b, primary: 0xffb47a, secondary: 0xf9dec8, core: 0xfff3d0 },
  ocean: { background: 0x071012, primary: 0x5dbec4, secondary: 0x8dafa7, core: 0xd9fff4 },
  ember: { background: 0x110a08, primary: 0xe56d3b, secondary: 0xf0aa55, core: 0xffe0a0 },
  violet: { background: 0x0d0a11, primary: 0xa47bc1, secondary: 0xd2a2b8, core: 0xf4d8dc },
  void: { background: 0x070909, primary: 0x53615f, secondary: 0x91a69e, core: 0xd1ddd4 },
}

const QUALITY = {
  low: { segments: 12, particles: 90, pixelRatio: 1.25 },
  medium: { segments: 18, particles: 180, pixelRatio: 1.65 },
  high: { segments: 26, particles: 320, pixelRatio: 2 },
} satisfies Record<RenderQuality, { segments: number; particles: number; pixelRatio: number }>

export class AuraRenderer {
  readonly canvas: HTMLCanvasElement
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  private readonly renderer: THREE.WebGLRenderer
  private readonly flower = new THREE.Group()
  private readonly formParts: AuraFormPart[]
  private readonly particles: THREE.Points
  private readonly resizeObserver: ResizeObserver
  private animationFrame: number | null = null
  private paused = false
  private visible = !document.hidden
  private startTime = performance.now()

  constructor(
    private readonly container: HTMLElement,
    private readonly plan: AuraScenePlan,
    quality: RenderQuality,
    private readonly reducedMotion: boolean,
    private readonly onContextLost: () => void,
  ) {
    const palette = PALETTES[plan.atmosphere.palette]
    const settings = QUALITY[quality]
    this.renderer = new THREE.WebGLRenderer({
      antialias: quality !== 'low',
      preserveDrawingBuffer: true,
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, settings.pixelRatio))
    this.renderer.setClearColor(palette.background, 1)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 0.8 + plan.atmosphere.brightness * 0.55
    this.canvas = this.renderer.domElement
    this.canvas.dataset.renderer = 'three'
    this.container.append(this.canvas)
    this.camera.position.set(0, 0.25, 6.3)
    this.scene.add(this.flower)
    this.addLighting(palette)
    this.formParts = createAuraForm(this.flower, plan, palette, settings.segments)
    this.particles = this.addParticles(palette, settings.particles)
    this.addAtmosphere(palette)
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost)
    document.addEventListener('visibilitychange', this.handleVisibility)
    this.resize()
    this.renderFrame(performance.now())
    this.start()
  }

  private addLighting(palette: AuraColors): void {
    this.scene.add(new THREE.AmbientLight(palette.secondary, 1.4))
    const key = new THREE.DirectionalLight(palette.core, 4.2)
    key.position.set(2.5, 3.5, 4)
    this.scene.add(key)
    const rim = new THREE.PointLight(palette.primary, 9, 14)
    rim.position.set(-2.5, -1, 2.4)
    this.scene.add(rim)
  }

  private addParticles(palette: AuraColors, maximum: number): THREE.Points {
    const count = Math.round(maximum * this.plan.atmosphere.particleDensity)
    const positions = new Float32Array(count * 3)
    const random = createSeededRandom(
      hashText(`${this.plan.seed}:${this.plan.variation}:particles`),
    )
    for (let index = 0; index < count; index += 1) {
      const radius = 1.7 + random() * 2.5
      const angle = random() * Math.PI * 2
      positions[index * 3] = Math.cos(angle) * radius
      positions[index * 3 + 1] = Math.sin(angle) * radius
      positions[index * 3 + 2] = (random() - 0.5) * 3.6
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: palette.secondary,
        size: 0.025 + this.plan.atmosphere.bloomStrength * 0.045,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    this.scene.add(points)
    return points
  }

  private addAtmosphere(palette: AuraColors): void {
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 24, 16),
      new THREE.MeshBasicMaterial({
        color: palette.primary,
        transparent: true,
        opacity: this.plan.atmosphere.bloomStrength * 0.065,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
      }),
    )
    halo.scale.setScalar(1.25 + this.plan.motion.outwardFlow * 0.35)
    this.scene.add(halo)
  }

  private resize(): void {
    const width = Math.max(1, this.container.clientWidth)
    const height = Math.max(1, this.container.clientHeight)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height, false)
    this.renderer.render(this.scene, this.camera)
  }

  private readonly handleVisibility = (): void => {
    this.visible = !document.hidden
    if (this.visible) this.start()
    else this.stop()
  }

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault()
    this.stop()
    this.onContextLost()
  }

  private renderFrame(time: number): void {
    if (!this.paused && !this.reducedMotion) {
      const elapsed = (time - this.startTime) / 1000
      const pulse =
        1 + Math.sin(elapsed * (0.7 + this.plan.motion.speed * 2)) * this.plan.motion.pulse * 0.12
      this.flower.scale.setScalar(pulse)
      this.animateGroup(elapsed)
      this.formParts.forEach((part, index) => this.animatePart(part, elapsed, index))
      this.particles.rotation.z = -elapsed * this.plan.motion.speed * 0.06
    }
    this.renderer.render(this.scene, this.camera)
  }

  private animateGroup(elapsed: number): void {
    const family = this.plan.flower.family
    if (family === 'lotus') this.flower.rotation.z = elapsed * this.plan.motion.rotation
    if (family === 'crystal') this.flower.rotation.z = Math.sin(elapsed * 0.24) * 0.035
    if (family === 'nebula')
      this.flower.rotation.z = elapsed * (0.04 + this.plan.motion.speed * 0.08)
    if (family === 'ribbon') this.flower.rotation.z = Math.sin(elapsed * 0.2) * 0.09
    this.flower.rotation.x =
      family === 'ribbon'
        ? Math.sin(elapsed * 0.32) * 0.12
        : Math.sin(elapsed * 0.3) * this.plan.motion.turbulence * 0.16
  }

  private animatePart(part: AuraFormPart, elapsed: number, index: number): void {
    const wave = Math.sin(elapsed * this.plan.motion.speed + part.phase + index * 0.13)
    part.mesh.scale.copy(part.baseScale)
    part.mesh.position.copy(part.basePosition)
    part.mesh.rotation.copy(part.baseRotation)
    if (part.motion === 'breathe') part.mesh.scale.multiplyScalar(1 + wave * 0.035)
    if (part.motion === 'shard') {
      part.mesh.scale.y *= 1 + wave * 0.025
      part.mesh.rotation.z += wave * 0.018
    }
    if (part.motion === 'orbit') {
      const angle = elapsed * (0.03 + this.plan.motion.speed * 0.035)
      part.mesh.position.x =
        part.basePosition.x * Math.cos(angle) - part.basePosition.y * Math.sin(angle)
      part.mesh.position.y =
        part.basePosition.x * Math.sin(angle) + part.basePosition.y * Math.cos(angle)
      part.mesh.scale.multiplyScalar(1 + wave * 0.05)
    }
    if (part.motion === 'wave') {
      part.mesh.position.y += wave * 0.055
      part.mesh.rotation.x += wave * 0.035
    }
  }

  private readonly tick = (time: number): void => {
    this.animationFrame = null
    if (!this.visible) return
    this.renderFrame(time)
    this.start()
  }

  private start(): void {
    if (this.animationFrame === null && !this.reducedMotion && this.visible) {
      this.animationFrame = requestAnimationFrame(this.tick)
    }
  }

  private stop(): void {
    if (this.animationFrame !== null) cancelAnimationFrame(this.animationFrame)
    this.animationFrame = null
  }

  setPaused(paused: boolean): void {
    this.paused = paused
    this.renderFrame(performance.now())
  }

  dispose(): void {
    this.stop()
    this.resizeObserver.disconnect()
    document.removeEventListener('visibilitychange', this.handleVisibility)
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost)
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        object.geometry.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach((material) => material.dispose())
      }
    })
    this.renderer.dispose()
    this.canvas.remove()
  }
}
