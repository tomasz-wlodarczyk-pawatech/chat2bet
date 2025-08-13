"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Header } from "@/components/ui/header"
import { AIChatHeader } from "@/components/ui/ai-chat-header"
import { AIChat } from "@/components/ui/ai-chat"
import { Betslip } from "@/components/ui/betslip"
import { ChatInputBar } from "@/components/ui/chat-input-bar"
import { Ticket, Zap, Target, Trophy, TrendingUp, Eye } from 'lucide-react'

// Define types
interface BettingData {
  date: string
  time: string
  sport: string
  league: string
  homeTeam: string
  awayTeam: string
  startTime: string
  markets: Array<{
    id: string
    name: string
    selections: Array<{
      name: string
      odds: string
      selectionId: string
      hot: boolean
      isSelected: boolean
      startTime: string // Add startTime to selection level too
    }>
  }>
}

interface BetSelection {
  name: string
  odds: string
  selectionId: string
  matchInfo: string
  marketName: string
  startTime: string // Required field from endpoint
}

interface ChatMessage {
  id: string
  type: "user" | "bot" | "system" | "betting-data"
  content: string
  timestamp: Date
  bettingData?: BettingData[]
}

interface QuickAction {
  id: string
  label: string
  icon: React.ReactNode
  prompt: string
  count?: number
  disabled?: boolean
}

const initialMessage = {
  id: "welcome-system",
  type: "system",
  content: "Hi there! Chat and bet on leagues, events and specific markets",
  timestamp: new Date(),
}

const generateSessionId = () => {
  return "session_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
}

// IMPORTANT: Adjust these pixel values to match your actual component heights
const HEADER_HEIGHT_PX = 60 // Main application header
const AI_CHAT_HEADER_HEIGHT_PX = 69 // The new sticky AIChatHeader (p-4 + border + content)
const CHAT_INPUT_BAR_HEIGHT_PX = 72 // Chat input bar at the bottom
const PAGE_CONTAINER_PADDING_PX = 16 * 2 // p-4 for container (1rem top + 1rem bottom for the content inside main)

// LocalStorage keys
const STORAGE_KEYS = {
  CHAT_MESSAGES: "chat2bet_messages",
  BET_SELECTIONS: "chat2bet_betselections",
  SESSION_ID: "chat2bet_sessionid",
  HAS_SEEN_LIVE: "chat2bet_hasseenlive",
  HAS_SEEN_VS: "chat2bet_hasseenvs",
}

export default function Home() {
  const [betSelections, setBetSelections] = useState<BetSelection[]>([])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isMobileBetslipOpen, setIsMobileBetslipOpen] = useState(false)

  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage])
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState(() => generateSessionId())
  const [hasSeenLive, setHasSeenLive] = useState(false)
  const [hasSeenVs, setHasSeenVs] = useState(false)
  const [liveEventsCount, setLiveEventsCount] = useState<number | null>(null)
  const [isLoadingLiveCount, setIsLoadingLiveCount] = useState(true)

  // Load state from localStorage on component mount
  useEffect(() => {
    const loadStateFromStorage = () => {
      try {
        // Load chat messages
        const savedMessages = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES)
        if (savedMessages) {
          const parsedMessages = JSON.parse(savedMessages).map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }))
          setMessages(parsedMessages)
        }

        // Load bet selections
        const savedSelections = localStorage.getItem(STORAGE_KEYS.BET_SELECTIONS)
        if (savedSelections) {
          const parsedSelections = JSON.parse(savedSelections)
          console.log("Loading bet selections from localStorage:", parsedSelections)
          setBetSelections(parsedSelections)
        }

        // Load session ID
        const savedSessionId = localStorage.getItem(STORAGE_KEYS.SESSION_ID)
        if (savedSessionId) {
          setSessionId(savedSessionId)
        }

        // Load flags
        const savedHasSeenLive = localStorage.getItem(STORAGE_KEYS.HAS_SEEN_LIVE)
        if (savedHasSeenLive === "true") {
          setHasSeenLive(true)
        }

        const savedHasSeenVs = localStorage.getItem(STORAGE_KEYS.HAS_SEEN_VS)
        if (savedHasSeenVs === "true") {
          setHasSeenVs(true)
        }
      } catch (error) {
        console.error("Error loading state from localStorage:", error)
      }
    }

    loadStateFromStorage()
  }, [])

  // Save messages to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messages))
    } catch (error) {
      console.error("Error saving messages to localStorage:", error)
    }
  }, [messages])

  // Save bet selections to localStorage whenever they change
  useEffect(() => {
    try {
      console.log("Saving bet selections to localStorage:", betSelections)
      localStorage.setItem(STORAGE_KEYS.BET_SELECTIONS, JSON.stringify(betSelections))
    } catch (error) {
      console.error("Error saving bet selections to localStorage:", error)
    }
  }, [betSelections])

  // Save session ID to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId)
    } catch (error) {
      console.error("Error saving session ID to localStorage:", error)
    }
  }, [sessionId])

  // Save flags to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HAS_SEEN_LIVE, hasSeenLive.toString())
    } catch (error) {
      console.error("Error saving hasSeenLive to localStorage:", error)
    }
  }, [hasSeenLive])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HAS_SEEN_VS, hasSeenVs.toString())
    } catch (error) {
      console.error("Error saving hasSeenVs to localStorage:", error)
    }
  }, [hasSeenVs])

  useEffect(() => {
    const sessionToken = localStorage.getItem("sessionToken")
    setIsLoggedIn(!!sessionToken)
  }, [])

  useEffect(() => {
    const fetchLiveEventsCount = async () => {
      try {
        setIsLoadingLiveCount(true)
        const response = await fetch("https://pawa-proxy.replit.app/apiplus/events/live?x-pawa-brand=betpawa-uganda")
        if (response.ok) {
          const data = await response.json()
          const count = Array.isArray(data) ? data.length : data.events ? data.events.length : 0
          setLiveEventsCount(count)
        } else {
          setLiveEventsCount(0)
        }
      } catch (error) {
        console.error("Failed to fetch live events count:", error)
        setLiveEventsCount(0)
      } finally {
        setIsLoadingLiveCount(false)
      }
    }
    fetchLiveEventsCount()
    const interval = setInterval(fetchLiveEventsCount, 30000)
    return () => clearInterval(interval)
  }, [])

  const quickActionsList: QuickAction[] = [
    {
      id: "today-tips",
      label: "Popular Events",
      icon: <Target className="w-4 h-4" />,
      prompt: "Show me 5 most popular football events",
    },
    {
      id: "live-matches",
      label: "Live Matches",
      icon: <Zap className="w-4 h-4" />,
      prompt: "Show me live matches",
      count: liveEventsCount,
      disabled: liveEventsCount === 0 || liveEventsCount === null,
    },
    {
      id: "specific-league",
      label: "Specific League",
      icon: <Trophy className="w-4 h-4" />,
      prompt: "Give me 3 events from Premier League.",
    },
    {
      id: "high-odds-betslip",
      label: "High-Odds Betslip",
      icon: <TrendingUp className="w-4 h-4" />,
      prompt: "Create a betslip with total odds 30.",
    },
    {
      id: "match-preview",
      label: "Match Preview",
      icon: <Eye className="w-4 h-4" />,
      prompt: "Crystal Palace vs Liverpool",
    },
  ]

  const handleSelectionClick = (selection: BetSelection) => {
    console.log("Selection clicked:", selection)
    setBetSelections((prev) => {
      const matchInfo = selection.matchInfo
      const existingIndex = prev.findIndex((s) => s.matchInfo === matchInfo)
      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = selection
        console.log("Updated existing selection:", selection)
        return updated
      } else {
        console.log("Adding new selection:", selection)
        return [...prev, selection]
      }
    })
  }

  const handleRemoveSelection = (selectionId: string) => {
    setBetSelections((prev) => prev.filter((s) => s.selectionId !== selectionId))
  }

  const handleClearAll = () => {
    setBetSelections([])
  }

  const handleClearChat = () => {
    setMessages([initialMessage])

    // Reset session and flags
    const newSessionId = generateSessionId()
    setSessionId(newSessionId)
    setHasSeenLive(false)
    setHasSeenVs(false)
  }

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return
    const lowerText = messageText.toLowerCase()
    const containsLive = lowerText.includes("live")
    const containsVs = lowerText.includes("vs")
    let currentSessionId = sessionId
    if ((containsLive && !hasSeenLive) || (containsVs && !hasSeenVs)) {
      currentSessionId = generateSessionId()
      setSessionId(currentSessionId)
      if (containsLive) setHasSeenLive(true)
      if (containsVs) setHasSeenVs(true)
    }
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: messageText,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)
    try {
      // Get sessionToken from localStorage
      const sessionToken = localStorage.getItem("sessionToken")

      // Prepare headers with sessionToken
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }

      // Add Authorization header if sessionToken exists
      if (sessionToken) {
        headers["Authorization"] = `Bearer ${sessionToken}`
      }

      const response = await fetch("https://tomaszpawa.app.n8n.cloud/webhook/ff6effcd-daf5-4ecf-a45f-b1e3bbf7dcfd", {
        method: "POST",
        headers,
        body: JSON.stringify({ text: messageText }),
      })
      if (response.ok) {
        const data = await response.json()
        if (data.output && Array.isArray(data.output)) {
          // Transform the new n8n format to our expected BettingData format
          const transformedData = data.output.map((item: any) => {
            // Parse start_time to extract date and time
            const startTime = new Date(item.start_time)
            const date = startTime.toISOString().split("T")[0] // YYYY-MM-DD
            const time = startTime.toTimeString().split(" ")[0].substring(0, 5) // HH:MM

            // Parse competition to extract sport and league
            const competitionParts = item.competition.split(" - ")
            const sport = competitionParts[0] || "Football"
            const league = competitionParts.slice(1).join(" - ") || "Unknown League"

            // Parse event_name to extract team names
            const teamNames = item.event_name.split(" - ")
            const homeTeam = teamNames[0] || "Home Team"
            const awayTeam = teamNames[1] || "Away Team"

            // Check if it's a live event (if start_time is in the past and within reasonable range)
            const now = new Date()
            const isLive = startTime <= now && now.getTime() - startTime.getTime() < 3 * 60 * 60 * 1000 // Within 3 hours

            // Transform markets and selections
            const transformedMarkets = item.markets.map((market: any) => ({
              id: market.id,
              name: market.name,
              selections: market.selections.map((selection: any) => ({
                name: selection.name,
                odds: selection.odds,
                selectionId: selection.id, // Map id to selectionId
                hot: selection.hot === 1, // Convert number to boolean
                isSelected: selection.isSelected === true, // Handle isSelected field
                startTime: item.start_time, // Add startTime to each selection
              })),
            }))

            return {
              date,
              time,
              sport,
              league,
              homeTeam,
              awayTeam,
              startTime: item.start_time, // Use original start_time from endpoint
              isLive,
              markets: transformedMarkets,
            }
          })

          // Auto-add selected items to betslip
          const autoSelectedItems: BetSelection[] = []
          transformedData.forEach((event) => {
            event.markets.forEach((market) => {
              market.selections.forEach((selection) => {
                if (selection.isSelected) {
                  const betSelection: BetSelection = {
                    name: selection.name,
                    odds: selection.odds,
                    selectionId: selection.selectionId,
                    matchInfo: `${event.homeTeam} vs ${event.awayTeam}`,
                    marketName: market.name,
                    startTime: selection.startTime, // Use startTime from selection
                  }
                  console.log("Creating bet selection with startTime:", betSelection)
                  autoSelectedItems.push(betSelection)
                }
              })
            })
          })

          // Add auto-selected items to betslip
          if (autoSelectedItems.length > 0) {
            setBetSelections((prev) => {
              const updated = [...prev]
              autoSelectedItems.forEach((newSelection) => {
                const matchInfo = newSelection.matchInfo
                const existingIndex = updated.findIndex((s) => s.matchInfo === matchInfo)
                if (existingIndex >= 0) {
                  // Replace existing selection for the same match
                  updated[existingIndex] = newSelection
                } else {
                  // Add new selection
                  updated.push(newSelection)
                }
              })
              console.log("Updated bet selections with startTime:", updated)
              return updated
            })
          }

          const botMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: "bot",
            content: `Found ${transformedData.length} betting opportunities:${autoSelectedItems.length > 0 ? ` (${autoSelectedItems.length} automatically added to betslip)` : ""}`,
            timestamp: new Date(),
          }
          const bettingMessage: ChatMessage = {
            id: (Date.now() + 2).toString(),
            type: "betting-data",
            content: "",
            timestamp: new Date(),
            bettingData: transformedData,
          }
          setMessages((prev) => [...prev, botMessage, bettingMessage])
        } else if (data.output && typeof data.output === "string") {
          const botMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: "bot",
            content: data.output,
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, botMessage])
        } else {
          const botMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: "bot",
            content: data.message || data.response || "How can I help?",
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, botMessage])
        }
      } else {
        throw new Error("API request failed")
      }
    } catch (error) {
      console.error("Chat error:", error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: "Sorry, technical difficulties. Please try again.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickActionClick = (action: QuickAction) => {
    if (action.disabled) return
    handleSendMessage(action.prompt)
  }

  const handleVoiceNotSupported = () => {
    const notSupportedMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "system",
      content: "Voice input is not supported or permission denied. Please type or try Chrome/Safari/Edge.",
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, notSupportedMessage])
  }

  // Calculate the top position for AIChatHeader based on the main Header's height
  const aiChatHeaderStickyTopClass = `top-[${HEADER_HEIGHT_PX}px]`

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <AIChatHeader stickyTopClass={aiChatHeaderStickyTopClass} onClearChat={handleClearChat} />
      <main className="flex-1 overflow-y-auto bg-gray-50 pb-4 mb-8">
        <div className="px-4 pb-4 h-full pt-4">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-8">
              <div
                style={{
                  height: `calc(100vh - ${HEADER_HEIGHT_PX}px - ${AI_CHAT_HEADER_HEIGHT_PX}px - ${CHAT_INPUT_BAR_HEIGHT_PX}px - ${PAGE_CONTAINER_PADDING_PX}px)`,
                  minHeight: "200px",
                }}
              >
                <AIChat
                  messages={messages}
                  isLoading={isLoading}
                  quickActions={quickActionsList}
                  isLoadingLiveCount={isLoadingLiveCount}
                  liveEventsCount={liveEventsCount}
                  onQuickAction={handleQuickActionClick}
                  onSelectionClick={handleSelectionClick}
                  onSmartTipClick={handleSendMessage}
                  onRetryMessage={handleSendMessage}
                />
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-4">
              <div
                className="sticky"
                style={{
                  top: `${HEADER_HEIGHT_PX + AI_CHAT_HEADER_HEIGHT_PX + 16}px`,
                  height: `calc(100vh - ${HEADER_HEIGHT_PX}px - ${AI_CHAT_HEADER_HEIGHT_PX}px - ${CHAT_INPUT_BAR_HEIGHT_PX}px - 32px)`,
                }}
              >
                <Betslip
                  selections={betSelections}
                  onRemoveSelection={handleRemoveSelection}
                  onClearAll={handleClearAll}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      <ChatInputBar
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
        onVoiceNotSupported={handleVoiceNotSupported}
      />
      {!isMobileBetslipOpen && (
        <button
          onClick={() => setIsMobileBetslipOpen(true)}
          className="fixed right-6 lg:hidden bg-lime-500 text-black p-4 rounded-full shadow-xl z-40 flex items-center justify-center hover:bg-lime-600 transition-colors"
          style={{ bottom: `${CHAT_INPUT_BAR_HEIGHT_PX + 16}px` }}
          aria-label="Open Betslip"
        >
          <Ticket className="w-6 h-6" />
          {betSelections.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {betSelections.length}
            </span>
          )}
        </button>
      )}
      {isMobileBetslipOpen && (
        <div className="fixed inset-0 z-[1000] bg-black bg-opacity-60 flex flex-col justify-end lg:hidden animate-slide-up">
          <div className="absolute inset-0" onClick={() => setIsMobileBetslipOpen(false)}></div>
          <div className="bg-white w-full h-[90vh] max-h-[90vh] rounded-t-lg shadow-xl flex flex-col relative">
            <Betslip
              selections={betSelections}
              onRemoveSelection={handleRemoveSelection}
              onClearAll={handleClearAll}
              onClose={() => setIsMobileBetslipOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
