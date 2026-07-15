import { useEffect, useRef } from 'react'
import type { AuraScenePlan, RenderQuality } from './types'

type RendererInstance = import('./renderer/AuraRenderer').AuraRenderer

type AuraCanvasProps = {
  plan: AuraScenePlan
  name: string
  quality: RenderQuality
  paused: boolean
  reducedMotion: boolean
  onCanvas: (canvas: HTMLCanvasElement | null) => void
  onReady: () => void
  onContextLost: () => void
}

export function AuraCanvas({
  plan,
  name,
  quality,
  paused,
  reducedMotion,
  onCanvas,
  onReady,
  onContextLost,
}: AuraCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<RendererInstance | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    void import('./renderer/AuraRenderer')
      .then(({ AuraRenderer }) => {
        if (cancelled) return
        const renderer = new AuraRenderer(host, plan, quality, reducedMotion, onContextLost)
        rendererRef.current = renderer
        onCanvas(renderer.canvas)
        onReady()
      })
      .catch(() => onContextLost())
    return () => {
      cancelled = true
      onCanvas(null)
      rendererRef.current?.dispose()
      rendererRef.current = null
    }
  }, [onCanvas, onContextLost, onReady, plan, quality, reducedMotion])

  useEffect(() => {
    rendererRef.current?.setPaused(paused)
  }, [paused])

  return (
    <div
      ref={hostRef}
      className="aura-canvas"
      role="img"
      aria-label={`${name} 3D 오라 장면`}
      data-seed={plan.seed}
      data-variation={plan.variation}
      data-family={plan.flower.family}
    />
  )
}
