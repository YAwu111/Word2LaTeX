import { SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

import { Label } from '@/components/ui/label'
import type { DocumentLayoutSettings } from '@/types/layout'

interface LayoutSettingsPanelProps {
  settings: DocumentLayoutSettings
  onChange: (settings: DocumentLayoutSettings) => void
  compact?: boolean
}

interface SliderFieldProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  onChange: (value: number) => void
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-white/90">
          {label}
        </Label>
        <span className="text-xs text-muted-foreground">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        className="h-2 w-full cursor-pointer accent-white"
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

export function LayoutSettingsPanel({
  settings,
  onChange,
  compact = false,
}: LayoutSettingsPanelProps) {
  function patch(partial: Partial<DocumentLayoutSettings>) {
    onChange({ ...settings, ...partial })
  }

  return (
    <div
      className={
        compact
          ? 'space-y-4'
          : 'rounded-xl border border-border/80 bg-background/30 p-4'
      }
    >
      {!compact && (
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-white/80" />
          <div>
            <p className="text-sm font-medium text-white">排版参数</p>
            <p className="text-xs text-muted-foreground">
              实时调整原文件预览，并同步注入 LaTeX 排版命令
            </p>
          </div>
        </div>
      )}

      <div className={cn('grid gap-4', compact ? 'grid-cols-1' : 'md:grid-cols-2')}>
        <SliderField
          id="line-height"
          label="行高"
          value={settings.lineHeight}
          min={1}
          max={2.5}
          step={0.05}
          unit=""
          onChange={(lineHeight) => patch({ lineHeight })}
        />
        <SliderField
          id="font-size"
          label="字号"
          value={settings.fontSizePt}
          min={9}
          max={18}
          step={0.5}
          unit="pt"
          onChange={(fontSizePt) => patch({ fontSizePt })}
        />
        <SliderField
          id="letter-spacing"
          label="字间距"
          value={settings.letterSpacingEm}
          min={0}
          max={0.2}
          step={0.01}
          unit="em"
          onChange={(letterSpacingEm) => patch({ letterSpacingEm })}
        />
        <SliderField
          id="paragraph-spacing"
          label="段间距"
          value={settings.paragraphSpacingPt}
          min={0}
          max={24}
          step={1}
          unit="pt"
          onChange={(paragraphSpacingPt) => patch({ paragraphSpacingPt })}
        />
      </div>
    </div>
  )
}
