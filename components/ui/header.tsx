"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { LogOut, ClipboardList } from "lucide-react"

interface BalanceData {
  balance: number
  currency: string
  bonusBalance?: number
}

type HeaderProps = {}

export function Header({}: HeaderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [balance, setBalance] = useState<BalanceData | null>(null)
  const [isLoadingBalance, setIsLoadingBalance] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in by checking for sessionToken
    const sessionToken = localStorage.getItem("sessionToken")
    if (sessionToken) {
      setIsLoggedIn(true)
      fetchBalance(sessionToken)
    }
  }, [])

  useEffect(() => {
    const handleRefreshBalance = () => {
      const sessionToken = localStorage.getItem("sessionToken")
      if (sessionToken) {
        fetchBalance(sessionToken)
      }
    }

    // Listen for balance refresh events
    window.addEventListener("refreshBalance", handleRefreshBalance)

    // Cleanup
    return () => {
      window.removeEventListener("refreshBalance", handleRefreshBalance)
    }
  }, [])

  const fetchBalance = async (sessionToken: string) => {
    setIsLoadingBalance(true)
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
      } else {
        console.error("Failed to fetch balance")
      }
    } catch (error) {
      console.error("Error fetching balance:", error)
    } finally {
      setIsLoadingBalance(false)
    }
  }

  const handleLogin = () => {
    router.push("/login")
  }

  const handleJoinNow = () => {
    router.push("/signup")
  }

  const handleLogout = () => {
    localStorage.removeItem("sessionToken")
    localStorage.removeItem("userUuid")
    setIsLoggedIn(false)
    setBalance(null)
    router.push("/")
  }

  const formatBalance = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: currency,
      currencyDisplay: 'code',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <header className="bg-white text-black px-4 py-3 sticky top-0 z-50 border-b">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          {/* Logo */}
          <Link className="flex items-center gap-1" href="/">
            <Image
              src="/chat2bet-logo.png"
              alt="Chat2Bet Logo"
              width={120} // Adjust width as needed
              height={30} // Adjust height as needed
            />
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Authentication Section */}
          {isLoggedIn ? (
            <div className="flex items-center gap-3">
              {/* Balance Display */}
              <div className="bg-white border border-gray-300 px-3 py-1.5 rounded-md">
                {isLoadingBalance ? (
                  <span className="text-sm text-gray-500">Loading...</span>
                ) : balance ? (
                  <div className="text-sm">
                    <span className="text-black font-semibold">{formatBalance(balance.balance, balance.currency)}</span>
                    {balance.bonusBalance && balance.bonusBalance > 0 && (
                      <span className="text-gray-500 ml-2">
                        +{formatBalance(balance.bonusBalance, balance.currency)} bonus
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-gray-500">Balance unavailable</span>
                )}
              </div>

              {/* My Bets Tab */}
              <button
                onClick={() => router.push("/my-bets")}
                className="px-3 py-1.5 text-sm font-medium text-black hover:bg-gray-100 rounded-md transition-colors"
              >
                <ClipboardList className="h-4 w-4" />
              </button>

              {/* Simple logout option */}
              <div className="relative group">
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-black hover:bg-gray-100 rounded-md whitespace-nowrap"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogin}
                className="text-black hover:bg-gray-100 font-medium"
              >
                LOGIN
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={handleJoinNow}
                className="bg-lime-500 hover:bg-lime-600 text-black font-medium"
              >
                JOIN NOW
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
