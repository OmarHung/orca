import type React from 'react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { translate } from '@/i18n/i18n'
import type { MondayCalendarEntry } from './monday-calendar-model'
import { daysBetween, formatMondayDay } from './monday-date-format'
import { MondayLabelBadge } from './MondayScheduleVisuals'
import { MondayItemLinkButtons } from './MondayItemLinkActions'

// Matches the tooltip it replaced, so a pass across the calendar doesn't pop a card per bar.
const HOVER_OPEN_DELAY_MS = 600
const HOVER_CLOSE_DELAY_MS = 100

export function mondayScheduleWarnings(entry: MondayCalendarEntry, today: string): string[] {
  const { schedule } = entry
  const warnings: string[] = []
  if (schedule.dueBeforeEnd && schedule.due && schedule.span) {
    warnings.push(
      translate('monday.warning.dueBeforeEnd', 'Due {{value0}} day(s) before the timeline ends', {
        value0: daysBetween(schedule.due, schedule.span.to)
      })
    )
  }
  if (schedule.overdue) {
    const deadline = schedule.due ?? schedule.span?.to ?? today
    warnings.push(
      translate('monday.warning.overdue', 'Overdue by {{value0}} day(s)', {
        value0: daysBetween(deadline, today)
      })
    )
  }
  return warnings
}

export function MondayItemHoverSummary({
  entry,
  today,
  children
}: {
  entry: MondayCalendarEntry
  today: string
  children: React.ReactElement
}): React.JSX.Element {
  const { item, schedule } = entry
  const warnings = mondayScheduleWarnings(entry, today)
  // Why a hover card: its link buttons need a surface the pointer can move onto.
  return (
    <HoverCard openDelay={HOVER_OPEN_DELAY_MS} closeDelay={HOVER_CLOSE_DELAY_MS}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent side="top" variant="row-details">
        <div className="space-y-0.5">
          <div className="font-medium">{item.name}</div>
          <div className="text-muted-foreground">
            {entry.boardName}
            {item.groupTitle ? ` · ${item.groupTitle}` : ''}
          </div>
          {item.status ? <MondayLabelBadge label={item.status} /> : null}
          {schedule.span ? (
            <div>
              {translate('monday.hover.span', 'Timeline {{value0}} → {{value1}}', {
                value0: formatMondayDay(schedule.span.from),
                value1: formatMondayDay(schedule.span.to)
              })}
            </div>
          ) : null}
          {schedule.due ? (
            <div>
              {translate('monday.hover.due', 'Due {{value0}}', {
                value0: formatMondayDay(schedule.due)
              })}
            </div>
          ) : null}
          {warnings.map((warning) => (
            <div key={warning} className="font-medium text-destructive">
              {warning}
            </div>
          ))}
        </div>
        {item.url ? (
          <div className="mt-2 border-t border-border pt-2">
            <MondayItemLinkButtons url={item.url} />
          </div>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  )
}
