"use client"

import { X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface BetSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  betDetails: {
    betId?: string
    stake: number
    totalOdds: number
    potentialPayout: number
    currency?: string
  }
  onContinueBetting: () => void
  onViewMyBets: () => void
}

export function BetSuccessModal({
  isOpen,
  onClose,
  betDetails,
  onContinueBetting,
  onViewMyBets,
}: BetSuccessModalProps) {
  if (!isOpen) return null

  const { betId, stake, totalOdds, potentialPayout, currency = "UGX" } = betDetails

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white relative">
        {/* Close button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 text-center">
          {/* Success heading */}
          <h2 className="text-2xl font-bold text-[#8BC34A] mb-6">Bet Placed Successfully!</h2>

          {/* Success icon */}
          <div className="w-16 h-16 bg-[#8BC34A]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="h-8 w-8 text-[#8BC34A]" />
          </div>

          {/* Success message */}
          <p className="text-gray-700 text-lg mb-8">Your bet has been placed successfully!</p>

          {/* Bet details */}
          <div className="space-y-4 text-left mb-8">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Bet ID:</span>
              <span className="text-gray-500">{betId || "Processing..."}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Stake:</span>
              <span className="text-gray-900 font-semibold">
                {currency} {stake.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Total Odds:</span>
              <span className="text-gray-900 font-semibold">{totalOdds.toFixed(2)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Potential Payout:</span>
              <span className="text-[#8BC34A] font-bold text-lg">
                {currency} {potentialPayout.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onContinueBetting}
              className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Continue Betting
            </Button>
            <Button onClick={onViewMyBets} className="flex-1 bg-[#8BC34A] hover:bg-[#7CB342] text-white">
              View My Bets
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
