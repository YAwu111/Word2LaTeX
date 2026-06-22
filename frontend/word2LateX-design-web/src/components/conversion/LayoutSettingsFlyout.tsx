import { SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { LayoutSettingsPanel } from '@/components/conversion/LayoutSettingsPanel'
import { Button } from '@/components/ui/button'
import type { DocumentLayoutSettings } from '@/types/layout'
import { cn } from '@/lib/utils'

interface LayoutSettingsFlyoutProps {
  settings: DocumentLayoutSettings
  onChange: (settings: DocumentLayoutSettings) => void
  children: ReactNode
  className?: string
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

export function LayoutSettingsMobileTrigger({
  onClick,
  className,
}: {
  onClick: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn('gap-1.5 md:hidden', className)}
      onClick={onClick}
    >
      <SlidersHorizontal className="size-3.5" />
      排版
    </Button>
  )
}

export function LayoutSettingsFlyout({
  settings,
  onChange,
  children,
  className,
  mobileOpen = false,
  onMobileOpenChange,
}: LayoutSettingsFlyoutProps) {
  const [isHoverOpen, setIsHoverOpen] = useState(false)
  const hoverTimeoutRef = useRef<number | null>(null)

  const clearHoverTimeout = useCallback(() => {
    if (hoverTimeoutRef.current !== null) {
      window.clearTimeout(hoverTimeoutRef.current)
      hoverTimeoutRef.current = null
    }
  }, [])

  const openHover = useCallback(() => {
    clearHoverTimeout()
    setIsHoverOpen(true)
  }, [clearHoverTimeout])

  const scheduleCloseHover = useCallback(() => {
    clearHoverTimeout()
    hoverTimeoutRef.current = window.setTimeout(() => {
      setIsHoverOpen(false)
    }, 220)
  }, [clearHoverTimeout])

  useEffect(() => () => clearHoverTimeout(), [clearHoverTimeout])

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileOpen])

  return (
    <div className={cn('relative min-h-0 flex-1', className)}>
      <div
        className="absolute inset-y-0 left-0 z-20 hidden w-5 md:block"
        onMouseEnter={openHover}
        onMouseLeave={scheduleCloseHover}
        aria-hidden
      />

      <div
        className={cn(
          'absolute top-0 bottom-0 left-0 z-30 hidden w-72 transition-transform duration-300 ease-out md:block',
          isHoverOpen ? 'translate-x-0' : '-translate-x-[calc(100%-6px)]',
        )}
        onMouseEnter={openHover}
        onMouseLeave={scheduleCloseHover}
      >
        <div className="h-full overflow-y-auto rounded-r-xl border border-border/80 border-l-0 bg-card/95 p-3 shadow-xl backdrop-blur-md">
          <LayoutSettingsPanel settings={settings} onChange={onChange} compact />
        </div>
      </div>

      <div className="relative z-0 h-full">{children}</div>

      {mobileOpen && onMobileOpenChange && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            aria-label="关闭排版面板"
            onClick={() => onMobileOpenChange(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[78vh] overflow-y-auto rounded-t-2xl border border-border/80 bg-card p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-white">排版参数</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground"
                onClick={() => onMobileOpenChange(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
            <LayoutSettingsPanel settings={settings} onChange={onChange} compact />
          </div>
        </div>
      )}
    </div>
  )
}
