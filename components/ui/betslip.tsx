"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { X, ChevronRight } from 'lucide-react'
import { BetSuccessModal } from "@/components/ui/bet-success-modal"

interface BetSelection {
  name: string
  odds: string
  selectionId: string
  matchInfo: string
  marketName: string
  startTime: string // Required field from endpoint
}

interface BetslipProps {
  selections: BetSelection[]
  onRemoveSelection: (selectionId: string) => void
  onClearAll: () => void
  onClose?: () => void
}

export function Betslip({ selections, onRemoveSelection, onClearAll, onClose }: BetslipProps) {
  const [stake, setStake] = useState<string>("")
  const [acceptOddsChange, setAcceptOddsChange] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isPlacingBet, setIsPlacingBet] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successBetDetails, setSuccessBetDetails] = useState({
    betId: undefined,
    stake: 0,
    totalOdds: 0,
    potentialPayout: 0,
    currency: "UGX",
  })

  useEffect(() => {
    const sessionToken = localStorage.getItem("sessionToken")
    setIsLoggedIn(!!sessionToken)
  }, [])

  // Check if any selections have expired
  const hasExpiredSelections = () => {
    const now = new Date()
    return selections.some(selection => {
      const startTime = new Date(selection.startTime)
      return startTime < now
    })
  }

  // Check if a specific selection has expired
  const isSelectionExpired = (selection: BetSelection) => {
    const now = new Date()
    const startTime = new Date(selection.startTime)
    return startTime < now
  }

  const calculateTotalOdds = () => {
    if (selections.length === 0 || hasExpiredSelections()) return 0
    return selections.reduce((total, selection) => {
      if (isSelectionExpired(selection)) return total
      return total * Number.parseFloat(selection.odds)
    }, 1)
  }

  const calculatePotentialWin = () => {
    const totalOdds = calculateTotalOdds()
    const stakeAmount = Number.parseFloat(stake) || 0
    return totalOdds * stakeAmount
  }

  const formatCurrency = (amount: number) => {
    return `UGX ${amount.toFixed(2)}`
  }

  const handlePlaceBet = async () => {
    if (!isLoggedIn) {
      window.location.href = "/login"
      return
    }

    if (hasExpiredSelections()) {
      return // Don't place bet if selections are expired
    }

    if (!stake || Number.parseFloat(stake) < 1) {
      alert("Please enter a valid stake amount")
      return
    }

    setIsPlacingBet(true)

    try {
      // Prepare the bet request
      const betRequest = {
        stake: stake,
        legBonusSchemeId: 29,
        acceptAnyPrice: acceptOddsChange,
        calculatorsVersion: "V5",
        cutPlus: null,
        items: selections.map((selection) => ({
          selectionId: Number.parseInt(selection.selectionId),
          price: selection.odds,
          eligibleForBonus: true,
        })),
        stakeFormat: "STAKE",
        userState: {
          cashoutable: true,
          eligibleForBonus: true,
        },
        uuid: crypto.randomUUID(),
      }

      console.log("Placing bet request:", betRequest)

      const response = await fetch("https://pawagate.replit.app/api/fixed-odds-bets/v1/place-bet/real", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("sessionToken") || ""}`,
          "Content-Type": "application/json",
          "x-pawa-brand": "betpawa-uganda", // Hardcoded brand
           "x-miniapp-env": "production"
        },

        body: JSON.stringify(betRequest),
      })

      const result = await response.json()

      if (response.ok) {
        // Set success bet details for the modal
        setSuccessBetDetails({
          betId: result.betslipId,
          stake: Number.parseFloat(stake),
          totalOdds: calculateTotalOdds(),
          potentialPayout: calculatePotentialWin(),
          currency: "UGX",
        })

        // Show success modal
        setShowSuccessModal(true)

        // Trigger balance refresh in header
        window.dispatchEvent(new CustomEvent("refreshBalance"))
      } else {
        console.error("Bet placement failed:", result)
        alert(`Failed to place bet: ${result.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error placing bet:", error)
      alert("Failed to place bet. Please try again.")
    } finally {
      setIsPlacingBet(false)
    }
  }

  const handleContinueBetting = () => {
    setShowSuccessModal(false)
    onClearAll()
    setStake("")
  }

  const handleViewMyBets = () => {
    setShowSuccessModal(false)
    window.location.href = "/my-bets"
  }

  const expired = hasExpiredSelections()

  return (
    <div className="bg-white h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h3 className="text-sm font-semibold text-gray-900">Betslip</h3>
        <div className="flex items-center space-x-2">
          {selections.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-xs font-medium text-gray-700 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-100"
            >
              Clear All
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-800 lg:hidden p-1 -mr-1 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Expired Selections Error Message */}
      

      {/* Selections */}
      <div className="flex-grow overflow-y-auto">
        {selections.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 text-xs p-4">
            Your betslip is empty. Select odds to add them to your betslip.
          </div>
        ) : (
          <div>
            {selections.map((selection) => {
              // Parse team names from matchInfo (e.g., "Southern Soccer Academy vs Greenville Liberty")
              const teams = selection.matchInfo.split(" vs ")
              const homeTeam = teams[0] || ""
              const awayTeam = teams[1] || ""
              const matchName = `${homeTeam} - ${awayTeam}`
              const selectionExpired = isSelectionExpired(selection)

              return (
                <div key={selection.selectionId} className={`border-b relative ${selectionExpired ? 'bg-red-50' : ''}`}>
                  <div className="px-4 py-3">
                    <div className="flex justify-between items-start">
                      <button
                        onClick={() => onRemoveSelection(selection.selectionId)}
                        className="absolute left-4 top-4"
                      >
                        <X className="w-5 h-5 text-gray-400" />
                      </button>
                      <div className="ml-8 flex-grow">
                        <div className="flex justify-between items-center">
                          <div className="text-sm font-medium text-gray-900 hover:underline cursor-pointer flex items-center">
                            {matchName}
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </div>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          {selection.marketName} ({selection.name})
                        </div>
                      </div>
                      <div className={`text-base font-bold ml-3 ${selectionExpired ? 'text-red-500' : 'text-gray-900'}`}>
                        {selectionExpired ? 'N/A' : selection.odds}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Odds Change Option */}
      {!expired && selections.length > 0 && (
        <div className="border-t px-4 py-3 flex items-center">
          <Checkbox
            id="accept-odds"
            checked={acceptOddsChange}
            onCheckedChange={setAcceptOddsChange}
            className=" border-gray-300 rounded  text-white"
          />
          <label htmlFor="accept-odds" className="ml-2 text-xs text-gray-700">
            Accept odds change. <span className="text-gray-900 underline font-medium cursor-pointer">Learn More</span>
          </label>
        </div>
      )}

      {/* Stake Input */}
      {!expired && selections.length > 0 && (
        <div className="border-t px-4 py-3">
          <Input
            type="number"
            placeholder="Your stake..."
            value={stake}
            onChange={(e) => setStake(e.target.value)}
            className="w-full border-gray-300 text-sm"
            min="1"
          />
          <div className="text-xs text-gray-500 mt-1">Min Stake is 1</div>
        </div>
      )}

      {/* Odds Summary */}
      {!expired && selections.length > 0 && (
        <div className="border-t px-4 py-3 space-y-2">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-900 font-medium">Odds:</div>
            <div className="text-sm text-gray-900 font-bold">{calculateTotalOdds().toFixed(2)}</div>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-900 font-medium">Potential Winnings:</div>
            <div className="text-sm text-gray-900 font-bold">
              {formatCurrency(calculatePotentialWin() - (Number.parseFloat(stake) || 0))}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-900 font-medium">Payout:</div>
            <div className="text-sm text-gray-900 font-bold">{formatCurrency(calculatePotentialWin())}</div>
          </div>
        </div>
      )}

      {/* Place Bet Button */}
      {selections.length > 0 && (
        <div className="px-4 py-3 border-t">
        {expired && selections.length > 0 && (
        <div className="mt-4 mb-4  p-3 bg-red-100 border border-red-200 rounded-md">
          <p className="text-sm text-gray-800">
            All selections are no longer available. Click{" "}
            <button
              onClick={onClearAll}
              className="underline font-medium text-gray-900 hover:text-gray-700"
            >
              "Clear Betslip"
            </button>{" "}
            and make new selection
          </p>
        </div>
      )}
          <Button
            onClick={handlePlaceBet}
            className={`w-full py-3 text-sm font-bold ${
              expired 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : 'bg-lime-500 hover:bg-lime-600 text-black'
            }`}
            disabled={expired || !stake || Number.parseFloat(stake) < 1 || isPlacingBet}
          >
            {isPlacingBet ? "PLACING BET..." : expired ? "PLACE BET" : !isLoggedIn ? "LOG IN TO PLACE BET" : "PLACE BET"}
          </Button>
        </div>
      )}

      {/* Success Modal */}
      <BetSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        betDetails={successBetDetails}
        onContinueBetting={handleContinueBetting}
        onViewMyBets={handleViewMyBets}
      />
    </div>
  )
}
