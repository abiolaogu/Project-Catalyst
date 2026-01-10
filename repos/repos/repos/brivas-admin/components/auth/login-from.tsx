"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthFlow } from "@/hooks/use-brivas-admin"
import { Loader2, CheckCircle, AlertCircle } from "lucide-react"

export function LoginForm({ className, ...props }: React.ComponentProps<"form">) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const { 
    isAuthenticated, 
    isSubmitting, 
    success, 
    error, 
    handleLogin, 
    resetLoginState 
  } = useAuthFlow()

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (email && password) {
      console.log("Attempting login for:", { email, timestamp: new Date().toISOString() })
      await handleLogin(email, password)
    }
  }

  // Clear any previous errors when user starts typing
  useEffect(() => {
    if (error && (email || password)) {
      resetLoginState()
    }
  }, [email, password, error, resetLoginState])

  // Show success state briefly before redirect
  if (isAuthenticated && success) {
    return (
      <div className="flex flex-col items-center gap-4 text-center p-6">
        <CheckCircle className="h-12 w-12 text-green-500" />
        <div className="text-green-600 text-lg font-semibold">Login Successful!</div>
        <div className="text-sm text-muted-foreground">
          Welcome back! Redirecting to dashboard...
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Please wait</span>
        </div>
      </div>
    )
  }

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={handleSubmit} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Login as Admin</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Enter your credentials below to access the admin dashboard
        </p>
      </div>

      <div className="grid gap-6">
        {/* Email Field */}
        <div className="grid gap-3">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isSubmitting}
            className={cn(
              "transition-all",
              error && "border-red-300 focus:border-red-400"
            )}
          />
        </div>

        {/* Password Field */}
        <div className="grid gap-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isSubmitting}
            className={cn(
              "transition-all",
              error && "border-red-300 focus:border-red-400"
            )}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Display */}
        {success && !isAuthenticated && (
          <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 p-3 rounded-md border border-green-200">
            <CheckCircle className="h-4 w-4 flex-shrink-0" />
            <span>Login successful! Redirecting...</span>
          </div>
        )}

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isSubmitting || !email || !password}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </Button>

        {/* Development Info - Remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="text-xs text-muted-foreground bg-gray-50 p-2 rounded border">
            <strong>Debug Info:</strong>
            <br />
            Email: {email || 'Not entered'}
            <br />
            Password: {'*'.repeat(password.length) || 'Not entered'}
            <br />
            Submitting: {isSubmitting ? 'Yes' : 'No'}
            <br />
            Authenticated: {isAuthenticated ? 'Yes' : 'No'}
          </div>
        )}

        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
          <span className="bg-background text-muted-foreground relative z-10 px-2">
            Or continue with
          </span>
        </div>

        <Button variant="outline" className="w-full bg-transparent" type="button">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 mr-2">
            <path
              d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
              fill="currentColor"
            />
          </svg>
          Login with GitHub
        </Button>
      </div>

      <div className="text-center text-sm">
        Don&apos;t have an account?{" "}
        <a href="/create-admin" className="underline underline-offset-4 hover:text-primary transition-colors">
          Create Admin
        </a>
      </div>
    </form>
  )
}