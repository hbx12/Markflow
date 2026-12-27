import React, { useEffect, useRef } from 'react'

// Project a ribbon of points. Only the decorative canvas animates.
export function Wave({ theme, reduced }) {
  const ref = useRef()
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    let frame, last, elapsed = 0, visible = false
    function draw(t) {
      ctx.clearRect(0, 0, 720, 440)
      const dark = theme === 'dark'
      const rows = canvas.clientWidth < 500 ? 42 : 78
      for (let i = 0; i < rows; i++) {
        const z = i / (rows - 1)
        const crest = Math.pow(Math.cos(z * 6.28), 4)
        ctx.fillStyle = dark ? (z < .54 ? '#67ffcf' : '#b8fff3') : '#007c61'
        ctx.globalAlpha = .24 + .57 * crest
        ctx.beginPath()
        for (let j = 0; j < 185; j++) {
          const x = j * 4
          const a = x / 720
          const y = 228 + (z - .5) * 165 +
            (62 + 64 * a) * Math.sin(7.5 * a + 2.9 * z + .25 * Math.sin(t)) +
            31 * Math.cos(12 * a - 3 * z + t * .35)
          const r = rows < 78 ? 1.4 : .82 + .55 * crest
          ctx.moveTo(x+r,y)
          ctx.arc(x,y,r,0,Math.PI * 2)
        }
        ctx.fill()
      }
    }
    function animate(now) {
      if (now - last >= 75) {
        elapsed += Math.min(120, now - last)
        draw(elapsed / 1650)
        last = now
      }
      frame = requestAnimationFrame(animate)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !reduced) {
        last = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }
    draw(0)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(frame)
    }
  }, [theme, reduced])
  return <canvas ref={ref} width="1440" height="880" aria-hidden="true" />
}
