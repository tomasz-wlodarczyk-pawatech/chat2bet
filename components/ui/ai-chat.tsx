"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Bot, User, Loader2, RotateCcw } from "lucide-react"
import { SportCard } from "@/components/ui/sport-card"
import ReactMarkdown from "react-markdown"

interface ChatMessage {
  id: string
  type: "user" | "bot" | "system" | "betting-data"
  content: string
  timestamp: Date
  bettingData?: BettingData[]
}

interface BettingData {
  date: string
  time: string
  sport: string
  league: string
  homeTeam: string
  awayTeam: string
  isLive?: boolean
  markets: Array<{
    id: string
    name: string
    selections: Array<{
      name: string
      odds: string
      selectionId: string
    }>
  }>
}

interface QuickAction {
  id: string
  label: string
  icon: React.ReactNode
  prompt: string
  count?: number
  disabled?: boolean
}

interface BetSelection {
  name: string
  odds: string
  selectionId: string
  matchInfo: string
  marketName: string
}

interface AIChatProps {
  messages: ChatMessage[]
  isLoading: boolean
  quickActions: QuickAction[]
  isLoadingLiveCount: boolean
  liveEventsCount: number | null
  onQuickAction: (action: QuickAction) => void
  onSelectionClick: (selection: BetSelection) => void
  onSmartTipClick: (message: string) => void
  onRetryMessage: (messageContent: string) => void
}

export function AIChat({
  messages,
  isLoading,
  quickActions,
  isLoadingLiveCount,
  liveEventsCount,
  onQuickAction,
  onSelectionClick,
  onSmartTipClick,
  onRetryMessage,
}: AIChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [showQuickActions, setShowQuickActions] = useState(true)

  useEffect(() => {
    if (messages.length > 1 && messages.some((msg) => msg.type === "user" || msg.type === "bot")) {
      setShowQuickActions(false)
    } else if (messages.length <= 1) {
      setShowQuickActions(true)
    }
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getProseClasses = (messageType: string) => {
    const baseClasses = "text-sm prose prose-sm max-w-none"

    if (messageType === "user") {
      return `${baseClasses} prose-headings:text-white prose-p:text-white prose-strong:text-white prose-code:text-white prose-code:bg-white/20 prose-code:px-1 prose-code:rounded prose-ul:text-white prose-ol:text-white prose-li:text-white prose-a:text-white prose-blockquote:text-white`
    } else if (messageType === "system") {
      return `${baseClasses} prose-headings:text-blue-900 prose-p:text-blue-900 prose-strong:text-blue-900 prose-code:text-blue-900 prose-code:bg-blue-200 prose-code:px-1 prose-code:rounded prose-ul:text-blue-900 prose-ol:text-blue-900 prose-li:text-blue-900 prose-a:text-blue-700 prose-blockquote:text-blue-800`
    } else {
      return `${baseClasses} prose-headings:text-gray-900 prose-p:text-gray-900 prose-strong:text-gray-900 prose-code:text-gray-900 prose-code:bg-gray-200 prose-code:px-1 prose-code:rounded prose-ul:text-gray-900 prose-ol:text-gray-900 prose-li:text-gray-900 prose-a:text-gray-700 prose-blockquote:text-gray-800`
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-[0] py-[0] bg-whithe pb-[64px]">
      {showQuickActions && messages.length <= 1 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">Quick Actions</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <button
                key={action.id}
                onClick={() => onQuickAction(action)}
                disabled={isLoading || action.disabled}
                className={`p-3 text-left border border-gray-200 rounded transition-colors ${
                  action.disabled
                    ? "opacity-50 cursor-not-allowed bg-gray-50"
                    : "hover:bg-gray-50 hover:border-lime-500"
                } ${isLoading ? "opacity-50" : ""}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {action.icon}
                  <span className="font-medium text-sm text-gray-900">{action.label}</span>
                  {action.id === "live-matches" && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full ${
                        isLoadingLiveCount
                          ? "bg-gray-200 text-gray-500"
                          : liveEventsCount === 0
                            ? "bg-red-100 text-red-600"
                            : "bg-lime-100 text-lime-700"
                      }`}
                    >
                      {isLoadingLiveCount ? "..." : (liveEventsCount ?? "0")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 truncate">
                  {action.id === "live-matches" && action.disabled ? "No live matches available" : action.prompt}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {messages.map((message) => (
        <div key={message.id}>
          {message.type !== "betting-data" && (
            <div className={`flex gap-3 mt-2 ${message.type === "user" ? "justify-end" : "justify-start"}`}>
              {message.type !== "user" && (
                <div className="w-8 h-8 rounded-full bg-lime-500 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div className={`max-w-[80%] ${message.type === "user" ? "order-1" : ""}`}>
                <div
                  className={`rounded-lg p-3 ${
                    message.type === "user"
                      ? "bg-lime-500 text-white"
                      : message.type === "system"
                        ? "bg-blue-50 border border-blue-200 text-blue-900"
                        : "bg-gray-100 text-gray-900"
                  }`}
                >
                  {message.type === "system" && message.content.includes("Welcome") ? (
                    <p className="text-sm">Hi there! Chat with me and bet on leagues, events and specific markets.</p>
                  ) : (
                    <div className={getProseClasses(message.type)}>
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1 px-1">{formatTime(message.timestamp)}</p>
              </div>
              {message.type === "user" && (
                <div className="flex items-center gap-2 order-2 mr-2">
                  {!isLoading && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRetryMessage(message.content)}
                      className="w-3 h-3 p-0 text-gray-600 hover:text-lime-600 mb-4"
                      title="Retry message"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </Button>
                  )}
                  <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                </div>
              )}
            </div>
          )}

          {message.type === "betting-data" && message.bettingData && (
            <div className="space-y-3">
              {message.bettingData.map((match, index) => (
                <div key={`${message.id}-${index}`} className="ml-11">
                  <SportCard
                    time={match.time}
                    date={match.date}
                    homeTeam={match.homeTeam}
                    awayTeam={match.awayTeam}
                    league={match.league}
                    sport={match.sport}
                    markets={match.markets}
                    isLive={match.isLive}
                    onSelectionClick={onSelectionClick}
                    onSmartTipClick={onSmartTipClick}
                    className="max-w-full"
                  />
                </div>
              ))}
              <p className="text-xs text-gray-500 mt-2 ml-11">{formatTime(message.timestamp)}</p>
            </div>
          )}
        </div>
      ))}

      {isLoading && messages.length > 0 && messages[messages.length - 1].type === "user" && (
        <div className="flex gap-3 justify-start">
          <div className="w-8 h-8 rounded-full bg-lime-500 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="bg-gray-100 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
              <span className="text-sm text-gray-600">Analyzing...</span>
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}
