"use client"

interface AIChatHeaderProps {
  subtitle?: string
  stickyTopClass?: string // e.g., "top-[60px]" if main header is 60px
  onClearChat?: () => void // Add callback for clearing chat
}

export function AIChatHeader({
  subtitle = "How can I help you with your bet today?",
  stickyTopClass = "top-[60px]", // Default assuming main header is 60px
  onClearChat,
}: AIChatHeaderProps) {
  return (
    <div
      className={`flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 sticky w-full z-20 ${stickyTopClass}`}
    >
      <div className="flex items-center">
        <div>
          <p className="text-sm text-gray-600">{subtitle}</p>
        </div>
      </div>

      {/* Clear Chat Button */}
      {onClearChat && (
        <button
          onClick={onClearChat}
          className="text-xs font-medium text-gray-700 hover:text-gray-900 px-3 py-1.5 rounded-md hover:bg-gray-100 transition-colors"
        >
          Clear chat
        </button>
      )}
    </div>
  )
}
