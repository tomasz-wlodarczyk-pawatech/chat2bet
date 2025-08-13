"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Phone, Lock, AlertCircle } from "lucide-react"
import { Header } from "@/components/ui/header"
import { useRouter } from "next/navigation"

interface LoginResponse {
  userUuid: string
  sessionToken: string
}

interface ErrorResponse {
  error: string
  uuid?: string
  params?: string[]
  payload?: Record<string, any>
}

export default function LoginPage() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const router = useRouter()

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (error) setError(null)
  }

  const validateForm = () => {
    if (!formData.username.trim()) {
      setError("Phone number is required")
      return false
    }
    if (!formData.password.trim()) {
      setError("Password is required")
      return false
    }
    if (formData.password.length < 4) {
      setError("Password must be at least 4 characters long")
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch("https://pawagate.replit.app/api/user/v3/authenticate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-pawa-brand": "betpawa-uganda",
          "x-miniapp-env": "production"
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          rememberMe: formData.rememberMe,
        }),
      })

      if (response.ok) {
        const data: LoginResponse = await response.json()

        // Save sessionToken to localStorage
        if (data.sessionToken) {
          localStorage.setItem("sessionToken", data.sessionToken)
        }
        if (data.userUuid) {
          localStorage.setItem("userUuid", data.userUuid)
        }

        setSuccess("Login successful! Redirecting to home...")

        // Redirect to home page after a short delay
        setTimeout(() => {
          router.push("/")
        }, 1500)
      } else {
        const errorData: ErrorResponse = await response.json()

        // Handle specific error cases
        switch (errorData.error) {
          case "WRONG_USERNAME_OR_PASSWORD":
            setError("Invalid phone number or password. Please try again.")
            break
          case "ACCOUNT_CLOSED":
            setError("Your account has been closed. Please contact support.")
            break
          case "ACCOUNT_BANNED":
            setError("Your account has been banned. Please contact support for further information.")
            break
          case "ACCOUNT_TEMPORARILY_SUSPENDED":
            setError("Your account has been suspended. Please contact us for any inquiry.")
            break
          case "LOGINS_ATTEMPTS_EXCEEDED":
            setError("Too many login attempts. Please try again later.")
            break
          case "ACCOUNT_SELF_EXCLUDED":
            setError("Your account is self-excluded. Please contact support if you need assistance.")
            break
          default:
            setError(errorData.error || "Login failed. Please try again.")
        }
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.")
      console.error("Login error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="border-0">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-bold text-center text-gray-900">Welcome Back</CardTitle>
              <CardDescription className="text-center text-gray-600">Sign in to your betPaWa account</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Phone Number Input */}
                <div className="space-y-2">
                  <label htmlFor="username" className="text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="username"
                      type="tel"
                      placeholder="+256 700 000 000"
                      value={formData.username}
                      onChange={(e) => handleInputChange("username", e.target.value)}
                      className="pl-10"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      className="pl-10 pr-10"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    checked={formData.rememberMe}
                    onCheckedChange={(checked) => handleInputChange("rememberMe", checked as boolean)}
                    disabled={isLoading}
                  />
                  <label htmlFor="rememberMe" className="text-sm font-medium text-gray-700 cursor-pointer">
                    Remember me for 30 days
                  </label>
                </div>

                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Success Alert */}
                {success && (
                  <Alert className="border-lime-200 bg-lime-50">
                    <AlertCircle className="h-4 w-4 text-lime-600" />
                    <AlertDescription className="text-lime-800">{success}</AlertDescription>
                  </Alert>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  loading={isLoading}
                  disabled={isLoading}
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                </Button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or</span>
                </div>
              </div>

              {/* Additional Actions */}
              <div className="space-y-3">
                <Button
                  type="button"
                  variant="tertiary"
                  size="default"
                  className="w-full"
                  onClick={() => {
                    // Navigate to forgot password
                    console.log("Navigate to forgot password")
                  }}
                >
                  Forgot Password?
                </Button>

                <div className="text-center text-sm text-gray-600">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    className="font-medium text-lime-600 hover:text-lime-500"
                    onClick={() => {
                      // Navigate to sign up
                      console.log("Navigate to sign up")
                    }}
                  >
                    Sign up here
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
