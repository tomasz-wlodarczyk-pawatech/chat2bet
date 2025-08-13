"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/ui/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wallet, TrendingUp, History, Gift, AlertCircle } from "lucide-react"

interface BalanceData {
  balance: number
  currency: string
  bonusBalance?: number
  withdrawableBalance?: number
  pendingBalance?: number
}

interface UserData {
  userUuid: string
  sessionToken: string
}

export default function DashboardPage() {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [balance, setBalance] = useState<BalanceData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const sessionToken = localStorage.getItem("sessionToken")
    const userUuid = localStorage.getItem("userUuid")

    if (!sessionToken || !userUuid) {
      router.push("/login")
      return
    }

    setUserData({ sessionToken, userUuid })
    fetchBalance(sessionToken)
  }, [router])

  const fetchBalance = async (sessionToken: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("https://pawagate.replit.app/api/ledger/v1/funds/balance", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${sessionToken}`,
          "x-pawa-brand": "betpawa-uganda",
           "x-miniapp-env": "production"
        },
      })

      if (response.ok) {
        const balanceData = await response.json()
        setBalance(balanceData)
      } else if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem("sessionToken")
        localStorage.removeItem("userUuid")
        router.push("/login")
      } else {
        setError("Failed to load balance information")
      }
    } catch (err) {
      setError("Network error. Please check your connection.")
      console.error("Balance fetch error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const formatBalance = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const handleRefreshBalance = () => {
    if (userData?.sessionToken) {
      fetchBalance(userData.sessionToken)
    }
  }

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your dashboard...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
            <p className="text-gray-600">Here's your account overview</p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Balance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Main Balance */}
            <Card className="bg-gradient-to-br from-lime-500 to-lime-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium opacity-90">Main Balance</CardTitle>
                <Wallet className="h-4 w-4 opacity-90" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {balance ? formatBalance(balance.balance, balance.currency) : "Loading..."}
                </div>
                <p className="text-xs opacity-90 mt-1">Available for betting</p>
              </CardContent>
            </Card>

            {/* Bonus Balance */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Bonus Balance</CardTitle>
                <Gift className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {balance && balance.bonusBalance
                    ? formatBalance(balance.bonusBalance, balance.currency)
                    : formatBalance(0, balance?.currency || "UGX")}
                </div>
                <p className="text-xs text-gray-500 mt-1">Bonus funds</p>
              </CardContent>
            </Card>

            {/* Withdrawable Balance */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Withdrawable</CardTitle>
                <TrendingUp className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {balance && balance.withdrawableBalance
                    ? formatBalance(balance.withdrawableBalance, balance.currency)
                    : formatBalance(balance?.balance || 0, balance?.currency || "UGX")}
                </div>
                <p className="text-xs text-gray-500 mt-1">Ready to withdraw</p>
              </CardContent>
            </Card>

            {/* Pending Balance */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
                <History className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {balance && balance.pendingBalance
                    ? formatBalance(balance.pendingBalance, balance.currency)
                    : formatBalance(0, balance?.currency || "UGX")}
                </div>
                <p className="text-xs text-gray-500 mt-1">Pending transactions</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">Sports Betting</CardTitle>
                <CardDescription>Place bets on your favorite sports</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="primary">
                  View Sports
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">Casino Games</CardTitle>
                <CardDescription>Try your luck with casino games</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="secondary">
                  Play Casino
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">My Bets</CardTitle>
                <CardDescription>View your betting history</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="tertiary">
                  View Bets
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Account Actions</CardTitle>
              <CardDescription>Manage your account and funds</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button variant="primary" size="default">
                  Deposit Funds
                </Button>
                <Button variant="secondary" size="default">
                  Withdraw
                </Button>
                <Button variant="tertiary" size="default" onClick={handleRefreshBalance}>
                  Refresh Balance
                </Button>
                <Button variant="tertiary" size="default">
                  Transaction History
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
