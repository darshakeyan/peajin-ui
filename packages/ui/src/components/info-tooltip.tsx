"use client"

import { useId, useState, type ReactNode } from "react"
import { Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.js"
import { cn } from "../lib/utils.js"

interface InfoTooltipProps {
  content: ReactNode
  side?: "top" | "right" | "bottom" | "left"
  className?: string
  triggerAriaLabel?: string
  contentId?: string
}

export function InfoTooltip({
  content,
  side = "top",
  className,
  triggerAriaLabel = "More information",
  contentId,
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false)
  const generatedContentId = useId()
  const tooltipContentId = contentId ?? generatedContentId

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground/50 transition-colors hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
          onClick={() => setOpen(true)}
          aria-label={triggerAriaLabel}
          aria-expanded={open}
          aria-describedby={open ? tooltipContentId : undefined}
        >
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent id={tooltipContentId} side={side} sideOffset={6} className="max-w-[240px] text-center leading-relaxed">
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

interface LabelWithTooltipProps {
  label: string
  tooltip: ReactNode
  className?: string
  htmlFor?: string
  labelId?: string
}

export function LabelWithTooltip({ label, tooltip, className, htmlFor, labelId }: LabelWithTooltipProps) {
  const textClassName = cn("inline-flex items-center gap-1.5 text-sm font-medium", className)

  return (
    <span className="inline-flex items-center gap-1.5">
      {htmlFor ? (
        <label id={labelId} htmlFor={htmlFor} className={textClassName}>
          {label}
        </label>
      ) : (
        <span id={labelId} className={textClassName}>
          {label}
        </span>
      )}
      <InfoTooltip content={tooltip} triggerAriaLabel={`More information about ${label}`} />
    </span>
  )
}
