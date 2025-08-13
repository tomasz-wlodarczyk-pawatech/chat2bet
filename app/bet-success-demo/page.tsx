"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { BetSuccessModal } from "@/components/ui/bet-success-modal"

export default function BetSuccessDemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const sampleBetDetails = {
    betId: undefined, // Will show "Processing..."
    stake: 2.0,
    totalOdds: 3.42,
    potentialPayout: 6.84,
    currency: "UGX",
  }

  const handleContinueBetting = () => {
    setIsModalOpen(false)
    // Navigate to betting page or close modal
  }

  const handleViewMyBets = () => {
    setIsModalOpen(false)
    // Navigate to my bets page
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Bet Success Modal Demo</h1>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[#8BC34A] hover:bg-[#7CB342] text-white">
          Show Success Modal
        </Button>
      </div>

      <BetSuccessModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        betDetails={sampleBetDetails}
        onContinueBetting={handleContinueBetting}
        onViewMyBets={handleViewMyBets}
      />
    </div>
  )
}
