import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

import { beatToVisualHz } from '../lib/visual'
import { ORB } from '../lib/palette'

interface Props {
  beat: number
  volume: number
  isPlaying: boolean
}

/**
 * The living centerpiece: a soft orb whose breath rate maps to the beat (safely
 * compressed, never a strobe) and whose brightness maps to volume. Decorative,
 * so it is aria-hidden and freezes under prefers-reduced-motion.
 */
export default function Visualizer({ beat, volume, isPlaying }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  // Keep the latest props in a ref so the animation loop reads current values
  // without being torn down and recreated on every change.
  const stateRef = useRef({ beat, volume, isPlaying, reduced: !!reduced })
  stateRef.current = { beat, volume, isPlaying, reduced: !!reduced }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let intensity = 0 // smoothed 0..1 so play/pause eases

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const start = performance.now()

    const draw = (now: number) => {
      const s = stateRef.current
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      const cx = w / 2
      const cy = h / 2
      const t = (now - start) / 1000

      const target = s.isPlaying ? 0.25 + s.volume * 0.75 : 0.12
      intensity += (target - intensity) * 0.05

      const pulse = s.reduced ? 0.5 : (Math.sin(2 * Math.PI * beatToVisualHz(s.beat) * t) + 1) / 2

      ctx.clearRect(0, 0, w, h)
      const base = Math.min(w, h) * 0.3
      const coreR = base * (0.7 + pulse * 0.16) * (0.85 + intensity * 0.3)

      // Ambient glow wash.
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 2.4)
      glow.addColorStop(0, `rgba(${ORB.glow},${0.16 * intensity})`)
      glow.addColorStop(0.5, `rgba(${ORB.glowDeep},${0.07 * intensity})`)
      glow.addColorStop(1, `rgba(${ORB.glowDeep},0)`)
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      // Emanating rings.
      for (let i = 0; i < 3; i++) {
        const phase = (pulse + i / 3) % 1
        const r = coreR + phase * base * 1.5
        const alpha = (1 - phase) * 0.2 * intensity
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${ORB.ring},${alpha})`
        ctx.lineWidth = 1.25
        ctx.stroke()
      }

      // Core orb.
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR)
      core.addColorStop(0, `rgba(${ORB.core},${0.5 * intensity + 0.08})`)
      core.addColorStop(0.55, `rgba(${ORB.mid},${0.26 * intensity})`)
      core.addColorStop(1, `rgba(${ORB.glow},0)`)
      ctx.fillStyle = core
      ctx.beginPath()
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2)
      ctx.fill()

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}
