"use client"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Clock, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import BetButton from "@/components/ui/bet-button"
import { Button } from "@/components/ui/button"

interface Selection {
  name: string
  odds: string
  selectionId: string
  hot?: boolean
  isSelected?:boolean;
}

interface Market {
  id: string
  name: string
  selections: Selection[]
}

interface SportCardProps {
  time: string
  date: string
  homeTeam: string
  awayTeam: string
  league: string
  sport: string
  markets: Market[]
  onSelectionClick: (selection: Selection & { matchInfo: string; marketName: string }) => void
  onSmartTipClick?: (message: string) => void
  className?: string
  isLive?: boolean
}

// Helper function to format time and date
const formatDateTime = (time: string, date: string) => {
  try {
    // Combine date and time into a single Date object
    const dateTimeString = `${date} ${time}`
    const dateObj = new Date(dateTimeString)

    // Format to HH:MM YYYY-MM-DD
    const hours = dateObj.getHours().toString().padStart(2, "0")
    const minutes = dateObj.getMinutes().toString().padStart(2, "0")
    const year = dateObj.getFullYear()
    const month = (dateObj.getMonth() + 1).toString().padStart(2, "0")
    const day = dateObj.getDate().toString().padStart(2, "0")

    return `${hours}:${minutes} ${year}-${month}-${day}`
  } catch (error) {
    // Fallback to original format if parsing fails
    return `${time} ${date}`
  }
}

export function SportCard({
  time,
  date,
  homeTeam,
  awayTeam,
  league,
  sport,
  markets,
  onSelectionClick,
  onSmartTipClick,
  className,
  isLive,
}: SportCardProps) {
  const [selectedSelections, setSelectedSelections] = useState<Set<string>>(new Set())
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const mainMarket = markets[0]

  const handleClick = (selection: Selection, marketName: string) => {
    const matchInfo = `${homeTeam} vs ${awayTeam}`
    const eventId = `${homeTeam}-${awayTeam}-${date}-${time}` // Unique event identifier

    setSelectedSelections((prev) => {
      const updated = new Set<string>()

      // Keep selections from other events only
      prev.forEach((selectionId) => {
        // Check if this selection belongs to the current event by checking if any of the current market's selections match
        const belongsToCurrentEvent = mainMarket?.selections.some((s) => s.selectionId === selectionId)
        if (!belongsToCurrentEvent) {
          updated.add(selectionId)
        }
      })

      // Add the new selection (this replaces any previous selection from this event)
      updated.add(selection.selectionId)
      return updated
    })

    onSelectionClick({ ...selection, marketName, matchInfo })
  }

  const handleSmartTipClick = () => {
    const message = `${homeTeam} vs ${awayTeam}`
    onSmartTipClick?.(message)
  }

  return (
    <Card className={cn("border-border shadow-sm relative", className)}>
      <CardContent className="p-4 space-y-2">
        {/* Smart Tip Button or Live Pulse */}
        <div className="absolute top-2 right-2">
          {isLive ? (
            // Live Pulse Icon
            <div className="w-8 h-8 flex items-center justify-center">
              <div className="relative">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-75"></div>
              </div>
            </div>
          ) : (
            // Smart Tip Button (existing code)
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSmartTipClick}
                className="flex flex-row text-xs px-2 py-1 h-auto bg-lime-50 border-lime-200 text-lime-700 hover:bg-lime-100 hover:border-lime-300 text-[10px] font-medium"
              >
                <div className="flex flex-row justify-center items-center">
                  <div>SMART TIP</div>
                  <div
                    className="ml-1 p-0.5 flex  flex-row rounded-full hover:bg-lime-200 transition-colors"
                    onMouseEnter={() => setShowDisclaimer(true)}
                    onMouseLeave={() => setShowDisclaimer(false)}
                  >
                    <Info className="w-2.5 h-2.5" />
                  </div>
                </div>
              </Button>

              {/* Disclaimer Tooltip */}
              {showDisclaimer && (
                <div className="absolute top-full right-0 mt-1 w-72 p-2 bg-gray-900 text-white text-[9px] leading-tight rounded-lg shadow-lg z-[9999]">
                  <div className="flex items-start gap-1.5">
                    <Info className="w-2.5 h-2.5 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium mb-1 text-[9px]">Disclaimer:</p>
                      <p className="text-[8px] leading-relaxed">
                        This recommendation is generated by an AI system and is intended for informational purposes
                        only. Please use your own judgment and analysis before placing any bets. We do not guarantee the
                        accuracy or outcome of any suggestions provided.
                      </p>
                    </div>
                  </div>
                  {/* Arrow pointing up */}
                  <div className="absolute -top-1 right-4 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between pr-20">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span className="font-medium">{formatDateTime(time, date)}</span>
          </div>
        </div>

        {/* Teams */}
        <div>
          <h3 className="text-base font-semibold text-foreground leading-tight mb-1 mt-0">{homeTeam}</h3>
          <h3 className="text-base font-semibold text-foreground leading-tight mt-0">{awayTeam}</h3>
          <p className="text-xs text-muted-foreground mt-2">
            {sport} / {league}
          </p>
        </div>

        {/* Odds */}
        {mainMarket && (
          <div className="flex gap-2">
            {mainMarket.selections.slice(0, 3).map((selection) => {
              const isSelectedButton = selectedSelections.has(selection.selectionId) ?  selectedSelections.has(selection.selectionId) :  selection.isSelected

              return (
                <div key={selection.selectionId} className="flex-1 relative">
                  <BetButton
                    leftValue={selection.name}
                    rightValue={selection.odds}
                    hot={selection.hot}
                    className="w-full"
                    active={isSelectedButton}
                    onClick={() => handleClick(selection, mainMarket.name)}
                  />
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
