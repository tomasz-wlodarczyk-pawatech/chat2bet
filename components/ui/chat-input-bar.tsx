"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Mic, MicOff, Loader2 } from "lucide-react"

interface ChatInputBarProps {
  isLoading: boolean
  onSendMessage: (message: string) => void
  // Optional: if you need to inform parent about voice not supported
  onVoiceNotSupported?: () => void
}

export function ChatInputBar({ isLoading, onSendMessage, onVoiceNotSupported }: ChatInputBarProps) {
  const [inputValue, setInputValue] = useState("")
  const [isListening, setIsListening] = useState(false)
  const recognition = useRef<any>(null)

  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
      recognition.current = new SpeechRecognition()
      recognition.current.continuous = false
      recognition.current.interimResults = false
      recognition.current.lang = "en-US"

      recognition.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInputValue(transcript)
        setIsListening(false)
        // Optionally auto-send after voice input
        // handleSubmit(transcript);
      }

      recognition.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error)
        setIsListening(false)
      }
      recognition.current.onend = () => {
        setIsListening(false)
      }
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleSubmit = (text?: string) => {
    const messageToSend = typeof text === "string" ? text : inputValue
    if (!messageToSend.trim() || isLoading) return
    onSendMessage(messageToSend)
    setInputValue("")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleVoiceInput = () => {
    if (!recognition.current) {
      if (onVoiceNotSupported) {
        onVoiceNotSupported()
      } else {
        alert("Voice input is not supported in this browser. Please try Chrome, Safari, or Edge.")
      }
      return
    }

    if (isListening) {
      recognition.current.stop()
      setIsListening(false)
    } else {
      try {
        recognition.current.start()
        setIsListening(true)
      } catch (error) {
        console.error("Error starting speech recognition:", error)
        setIsListening(false)
        if (onVoiceNotSupported) {
          onVoiceNotSupported()
        } else {
          alert("Could not start voice input. Please check microphone permissions.")
        }
      }
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 w-full p-4 border-t border-gray-200 bg-white z-30 h-[72px] flex flex-col justify-center">
      <div className="flex items-center gap-2">
        <Input
          value={inputValue}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Type or tap the mic..."
          disabled={isLoading}
          className="flex-1 h-10"
        />
        <Button
          variant="outline"
          onClick={handleVoiceInput}
          disabled={isLoading}
          className={`h-10 px-3 ${!isListening ? "border-gray-300 text-gray-400" : "border-lime-500 text-lime-500"}`}
        >
          {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </Button>
        <Button
          onClick={() => handleSubmit()}
          disabled={!inputValue.trim() || isLoading}
          className="bg-lime-500 hover:bg-lime-600 text-white h-10 px-3"
        >
          {isLoading && inputValue.trim() ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  )
}
