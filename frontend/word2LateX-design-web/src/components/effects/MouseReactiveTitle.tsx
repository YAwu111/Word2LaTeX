import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

const RAINBOW_ALPHA = 0.85

function buildRainbowGradient(hueOffset: number, alpha = RAINBOW_ALPHA) {
  const stops = [0, 72, 144, 216, 288, 360].map((offset) => {
    const hue = (hueOffset + offset) % 360
    return `hsla(${hue} 88% 62% / ${alpha})`
  })
  return `linear-gradient(105deg, ${stops.join(', ')})`
}

function buildSpotlightMask(x: number, y: number, radius: number) {
  return `radial-gradient(circle ${radius}px at ${x}px ${y}px,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0.78) 32%,
    rgba(0, 0, 0, 0.45) 58%,
    rgba(0, 0, 0, 0.15) 78%,
    transparent 100%)`
}

interface MouseReactiveTitleProps {
  children: ReactNode
  timeScale?: number
  spotlightRadius?: number
  className?: string
}

export function MouseReactiveTitle({
  children,
  timeScale = 1,
  spotlightRadius = 140,
  className,
}: MouseReactiveTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [hueOffset, setHueOffset] = useState(0)

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      setMouse({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    },
    [],
  )

  useEffect(() => {
    if (!isHovering) return

    let frameId = 0
    const tick = (time: number) => {
      setHueOffset((time / 1000) * timeScale * 120)
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [isHovering, timeScale])

  const maskStyle = isHovering
    ? buildSpotlightMask(mouse.x, mouse.y, spotlightRadius)
    : 'none'

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-block select-none', className)}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onMouseMove={handleMouseMove}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-14 -inset-y-10 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.13) 0%, transparent 68%)',
        }}
      />

      <div className="relative z-0 font-bold tracking-tight text-inherit">
        {children}
      </div>

      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 z-10 font-bold tracking-tight',
          !isHovering && 'opacity-0',
        )}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: buildRainbowGradient(hueOffset),
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            transform: 'scale(1.008)',
            transformOrigin: 'center center',
            WebkitMaskImage: maskStyle,
            maskImage: maskStyle,
          }}
        >
          {children}
        </div>

        <div
          className="absolute inset-0 text-inherit"
          style={{
            WebkitMaskImage: maskStyle,
            maskImage: maskStyle,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
