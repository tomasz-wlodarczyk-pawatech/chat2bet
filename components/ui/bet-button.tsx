"use client"

import type React from "react"
import { Flame } from "lucide-react"
import { cn } from "@/lib/utils"

interface BetButtonProps {
  leftValue: string | number
  rightValue: string | number
  Icon?: React.ElementType
  active?: boolean
  onClick?: () => void
  className?: string
  hot?: boolean
}

export default function BetButton({
  leftValue,
  rightValue,
  Icon = undefined,
  active = false,
  onClick,
  hot = false,
  className,
}: BetButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-[8px] gap-4 justify-between px-2 py-2 text-sm font-extrabold ",
        "h-[36px]",
        active
          ? "bg-lime-500 text-foreground border border-lime-500 "
          : "bg-neutral-100  text-foreground border border-neutral-200",
        className,
        Icon && " gap-2",
      )}
    >
      <span className="font-semibold">{leftValue}</span>
      <div>
        <div className="flex items-center flex-row justify-center  flex-1">
          {hot && (
            <div className=" rounded-full p-0.5">
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
          )}
          <span className="font-semibold">{rightValue}</span>
        </div>
      </div>
    </button>
  )
}
