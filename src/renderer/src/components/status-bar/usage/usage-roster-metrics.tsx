import React from 'react'
import { cn } from '@/lib/class-names'
import type { UsagePercentageDisplay } from '../../../../../shared/agent-usage/display/usage-percentage-display'
import type { UsageSection } from './usage-headline-sections'
import { UsageValue } from './usage-meter'
import { getUsageWindowSeverity } from '../usage-pace'
import { UsagePaceBar, usageSeverityTextClass } from '../UsagePaceBar'

export function DetailMetric({
  section,
  label,
  display,
  now,
  title,
  blocked = false
}: {
  section: UsageSection
  label: string
  display: UsagePercentageDisplay
  now: number
  title?: string
  blocked?: boolean
}): React.JSX.Element {
  const severity = getUsageWindowSeverity(section.window, now)
  return (
    <span
      data-usage-window={section.label}
      title={title}
      className={`flex shrink-0 items-center gap-1.5 ${blocked ? 'opacity-50' : ''}`}
    >
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <UsagePaceBar
        window={section.window}
        display={display}
        now={now}
        plain={blocked}
        className="h-[5px] w-7"
      />
      <UsageValue
        usedPercent={section.window.usedPercent}
        display={display}
        className={cn('text-[11px]', !blocked && usageSeverityTextClass(severity))}
      />
    </span>
  )
}
