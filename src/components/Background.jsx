import React, { useEffect, useRef } from 'react'

export default function Background({ density = 50, colorful = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width = 0
    let height = 0
    let raf
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const particles = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const makeParticles = () => {
      particles.length = 0
      for (let i = 0; i < density; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.5 + Math.random() * 1.8,
          speed: 0.05 + Math.random() * 0.18,
          alpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          hue: colorful ? [0, 20, 42, 180, 220][Math.floor(Math.random() * 5)] : 43
        })
      }
    }

    const draw = (time = 0) => {
      ctx.clearRect(0, 0, width, height)
      particles.forEach((p) => {
        if (!reduced) {
          p.y -= p.speed
          p.phase += 0.008
          if (p.y < -4) {
            p.y = height + 4
            p.x = Math.random() * width
          }
        }
        const pulse = 0.55 + Math.sin(p.phase + time * 0.001) * 0.45
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = colorful
          ? `hsla(${p.hue}, 85%, 72%, ${p.alpha * pulse})`
          : `rgba(255, 213, 120, ${p.alpha * pulse})`
        ctx.fill()
      })
      if (!reduced) raf = requestAnimationFrame(draw)
    }

    resize()
    makeParticles()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [density, colorful])

  return <canvas className="particle-canvas" ref={canvasRef} aria-hidden="true" />
}
