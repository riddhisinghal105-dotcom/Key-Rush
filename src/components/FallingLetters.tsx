import { useEffect, useRef } from 'react'

type Drop = { x: number; y: number; speed: number; ch: string; size: number; color: string }

const CHARS = 'abcdefghijklmnopqrstuvwxyz'

export default function FallingLetters() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const css = getComputedStyle(document.documentElement)
    const colors = ['--neon-cyan', '--neon-magenta', '--neon-yellow', '--neon-green'].map((v) =>
      css.getPropertyValue(v).trim()
    )

    let drops: Drop[] = []
    let raf = 0

    function make(initial: boolean): Drop {
      return {
        x: Math.random() * canvas!.width,
        y: initial ? Math.random() * canvas!.height : -20,
        speed: 0.4 + Math.random() * 1.1,
        ch: CHARS[Math.floor(Math.random() * CHARS.length)],
        size: 16 + Math.random() * 22,
        color: colors[Math.floor(Math.random() * colors.length)] || '#3a6bff',
      }
    }

    function resize() {
      canvas!.width = window.innerWidth
      canvas!.height = window.innerHeight
      const count = Math.max(15, Math.floor(canvas!.width / 45))
      drops = Array.from({ length: count }, () => make(true))
    }

    function frame() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      ctx!.globalAlpha = 0.2
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]
        ctx!.font = `700 ${d.size}px "JetBrains Mono", monospace`
        ctx!.fillStyle = d.color
        ctx!.fillText(d.ch, d.x, d.y)
        d.y += d.speed
        if (d.y > canvas!.height + 30) drops[i] = make(false)
      }
      raf = requestAnimationFrame(frame)
    }

    resize()
    frame()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="falling" aria-hidden="true" />
}