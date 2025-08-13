"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/ui/header"
import { TrendingUp } from "lucide-react"

interface BetslipData {
  id: string
  uuid: string
  placed: string
  settled: string | null
  amount: number
  stake: number
  status: string
  payout: {
    payout: number
    grossPossibleWin: number
    netPossibleWin: number
    bonus: number
    bonusType: string
    oddsMultiplier: number | null
    multipliedOdds: number | null
    totalOdds: number
    netCompensation: number
  }
  settlementState: {
    settled: number
    total: number
    live: number
  }
  currencyCode: string
  deviceType: string
  selections: any[]
  betslipType: string
  virtualInfo: any
  cashoutInfo: {
    cashoutable: boolean
    result: any
  }
  taxInfo: {
    amount: number
    stakeTax: number
    enabled: boolean
    stakeTaxEnabled: boolean
    percentage: number | null
    type: string | null
    whtOffset: boolean
    compensationType: string | null
    compensationAmount: number
    compensationAmountTax: number
  }
  cutPlusInfo: any
}

interface BetslipsResponse {
  betslips: BetslipData[]
  hasMore: boolean
}

export default function MyBetsPage() {
  const [betslips, setBetslips] = useState<BetslipData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const sessionToken = localStorage.getItem("sessionToken")
    const userUuid = localStorage.getItem("userUuid")

    if (!sessionToken) {
      router.push("/login")
      return
    }

    fetchMyBets(sessionToken, userUuid || "")
  }, [router])

  const fetchMyBets = async (sessionToken: string, userUuid: string) => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://pawagate.replit.app/api/fixed-odds-bets/v1/betslip/pending?skip=0&take=25&uuid=${userUuid}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${sessionToken}`,
            "x-pawa-brand": "betpawa-uganda",
            "Content-Type": "application/json",
             "x-miniapp-env": "production"
          },
        },
      )

      if (response.ok) {
        const data: BetslipsResponse = await response.json()
        setBetslips(data.betslips)
      } else {
        setError("Failed to fetch bets")
      }
    } catch (err) {
      setError("Error loading bets")
      console.error("Error fetching bets:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      weekday: "short",
      month: "2-digit",
      day: "2-digit",
    })
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading your bets...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bets</h1>

        {betslips.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No pending bets found</div>
            <button
              onClick={() => router.push("/")}
              className="mt-4 px-6 py-2 bg-lime-500 text-black rounded-md hover:bg-lime-600 transition-colors"
            >
              Place Your First Bet
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {betslips.map((bet) => (
              <div key={bet.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                {/* Header */}
                <div className="flex justify-between items-start mb-3">
                  <div className="text-sm text-gray-600">{formatDate(bet.placed)}</div>
                  <div className="text-sm text-gray-500">ID: #{bet.id}</div>
                </div>

                {/* Settlement Status */}
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-orange-500">
                      {bet.settlementState.settled}/{bet.settlementState.total}
                    </span>
                    {bet.settlementState.live > 0 && <TrendingUp className="w-4 h-4 text-orange-500" />}
                  </div>

                  {bet.cashoutInfo.cashoutable && (
                    <button className="px-3 py-1 text-sm bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors">
                      Cashout 💰
                    </button>
                  )}
                </div>

                {/* Bet Details */}
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500 uppercase text-xs font-medium mb-1">STAKE</div>
                    <div className="font-semibold">{bet.stake.toFixed(2)}</div>
                  </div>

                  <div>
                    <div className="text-gray-500 uppercase text-xs font-medium mb-1">ODDS</div>
                    <div className="font-semibold">{bet.payout.totalOdds.toFixed(2)}</div>
                  </div>

                  <div>
                    <div className="text-gray-500 uppercase text-xs font-medium mb-1">PAYOUT</div>
                    <div className="font-semibold">
                      <span className="text-gray-400 text-xs">{bet.currencyCode}</span>{" "}
                      <span className="text-lg">{bet.payout.payout.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      bet.status === "PENDING"
                        ? "bg-yellow-100 text-yellow-800"
                        : bet.status === "WON"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {bet.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bonus Message */}
        {betslips.length > 0 && (
          <div className="mt-6 p-4 bg-lime-500 text-black rounded-lg">
            <div className="font-medium">Add 3 legs to your betslip to earn up to a 500% Win Bonus.</div>
          </div>
        )}
      </div>
    </div>
  )
}
