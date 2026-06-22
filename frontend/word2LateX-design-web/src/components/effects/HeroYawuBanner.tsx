import { useCallback, useEffect, useRef, useState } from 'react'

import yawuSrc from '@/assets/yawu.png'
import { cn } from '@/lib/utils'

interface HeroYawuBannerProps {
  imageWidthRatio?: number
  className?: string
}

const TILT_FACTOR = 8

export function HeroYawuBanner({
  imageWidthRatio = 0.85,
  className,
}: HeroYawuBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const subtitleSizerRef = useRef<HTMLParagraphElement>(null)
  const [transform, setTransform] = useState({
    rotateX: 0,
    rotateY: 0,
    shadowX: 0,
    shadowY: 14,
  })
  const [imageSize, setImageSize] = useState<number | null>(null)

  useEffect(() => {
    const node = subtitleSizerRef.current
    if (!node) return

    const update = () => {
      setImageSize(Math.round(node.offsetWidth * imageWidthRatio))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [imageWidthRatio])

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const box = imageRef.current?.getBoundingClientRect()
    if (!box) return

    const x = event.clientX
    const y = event.clientY
    const rotateX = (y - box.y - box.height / 2) / -TILT_FACTOR
    const rotateY = (x - box.x - box.width / 2) / TILT_FACTOR

    setTransform({
      rotateX,
      rotateY,
      shadowX: rotateY * 1.4,
      shadowY: 14 - rotateX * 0.8,
    })
  }, [])

  const handleMouseLeave = useCallback(() => {
    setTransform({ rotateX: 0, rotateY: 0, shadowX: 0, shadowY: 14 })
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    container.addEventListener('mousemove', handleMouseMove)
    container.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      container.removeEventListener('mousemove', handleMouseMove)
      container.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseMove, handleMouseLeave])

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex h-[320px] w-full flex-col items-center justify-end pb-6',
        className,
      )}
    >
      <p
        ref={subtitleSizerRef}
        aria-hidden
        className="pointer-events-none absolute top-0 mb-4 text-sm font-medium tracking-widest text-white/80 uppercase opacity-0"
      >
        Intelligent Document Conversion
      </p>

      <div
        className="[perspective:900px]"
        style={{ perspectiveOrigin: 'center center' }}
      >
        <div
          className="relative will-change-transform transition-[transform,box-shadow] duration-150 ease-out"
          style={{
            transform: `rotateX(${transform.rotateX}deg) rotateY(${transform.rotateY}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <img
            ref={imageRef}
            src={yawuSrc}
            alt=""
            draggable={false}
            className="aspect-square rounded-2xl object-cover"
            style={{
              width: imageSize ?? 280,
              height: imageSize ?? 280,
              boxShadow: `${transform.shadowX}px ${transform.shadowY}px 48px rgba(0,0,0,0.5), 0 10px 28px rgba(0,0,0,0.35)`,
            }}
          />
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--background)]"
      />
    </div>
  )
}
