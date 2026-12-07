import React from 'react'
import { Globe, Link } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { translate } from '@/i18n/i18n'
import { openMondayLinkInWindow } from './monday-browser-actions'

export async function copyMondayLink(url: string): Promise<void> {
  try {
    await window.api.ui.writeClipboardText(url)
    toast.success(translate('monday.detail.linkCopied', 'Link copied'))
  } catch {
    toast.error(translate('monday.detail.copyLinkFailed', 'Could not copy the link'))
  }
}

export function openMondayLinkInSystemBrowser(url: string): void {
  void openMondayLinkInWindow(url, { systemBrowser: true })
}

export function MondayIconAction(props: {
  label: string
  onClick: (event: React.MouseEvent) => void
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={props.label} onClick={props.onClick}>
          {props.children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={4}>
        {props.label}
      </TooltipContent>
    </Tooltip>
  )
}

/** The item's link, opened in the OS browser or copied, beside the panel's own Open in monday. */
export function MondayItemLinkIconActions({ url }: { url: string }): React.JSX.Element {
  return (
    <>
      <MondayIconAction
        label={translate('monday.browser.openExternal', 'Open in system browser')}
        onClick={() => openMondayLinkInSystemBrowser(url)}
      >
        <Globe />
      </MondayIconAction>
      <MondayIconAction
        label={translate('monday.detail.copyLink', 'Copy link')}
        onClick={() => void copyMondayLink(url)}
      >
        <Link />
      </MondayIconAction>
    </>
  )
}

/** The same two actions as labeled buttons, for the calendar's hover card. */
export function MondayItemLinkButtons({ url }: { url: string }): React.JSX.Element {
  return (
    <div className="flex flex-wrap gap-1">
      <Button variant="outline" size="xs" onClick={() => openMondayLinkInSystemBrowser(url)}>
        <Globe />
        {translate('monday.browser.openExternal', 'Open in system browser')}
      </Button>
      <Button variant="outline" size="xs" onClick={() => void copyMondayLink(url)}>
        <Link />
        {translate('monday.detail.copyLink', 'Copy link')}
      </Button>
    </div>
  )
}
