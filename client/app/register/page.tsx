"use client"

import type React from "react"
import { cn } from "@/lib/utils" // Fixed: changed from default import to named import
import { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { UtensilsCrossed, Loader2, Eye, EyeOff, Check, X } from "lucide-react"

export default function RegisterPage() {
  const { register } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password1: "",
    password2: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const passwordChecks = {
    length: formData.password1.length >= 8,
    uppercase: /[A-Z]/.test(formData.password1),
    lowercase: /[a-z]/.test(formData.password1),
    number: /\d/.test(formData.password1),
  }

  const passwordStrength = {
    met: Object.values(passwordChecks).filter(Boolean).length,
    total: Object.keys(passwordChecks).length,
  }

  const strengthColor =
    passwordStrength.met >= 4 ? "text-primary" : passwordStrength.met >= 2 ? "text-accent" : "text-destructive"

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required"
    }

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!formData.password1) {
      newErrors.password1 = "Password is required"
    } else if (formData.password1.length < 8) {
      newErrors.password1 = "Password must be at least 8 characters"
    }

    if (formData.password1 !== formData.password2) {
      newErrors.password2 = "Passwords do not match"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)
    try {
      await register(formData)
    } catch {
      // Error handling is done in AuthContext
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Improved logo section */}
        <div className="mb-10 flex flex-col items-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg">
            <UtensilsCrossed className="h-10 w-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Replate</h1>
          <p className="mt-2 text-base text-muted-foreground font-medium">Join the food-saving community</p>
        </div>

        <Card className="border-border/50 shadow-xl">
          <CardHeader className="space-y-2 pb-6">
            <CardTitle className="text-2xl">Create account</CardTitle>
            <CardDescription>Start reducing waste today</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5">
              <div className="space-y-2.5">
                <Label htmlFor="fullName" className="font-medium">
                  Full name
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  disabled={isLoading}
                  className={cn("h-10", errors.fullName ? "border-destructive" : "")}
                />
                {errors.fullName && <p className="text-xs text-destructive font-medium">{errors.fullName}</p>}
              </div>

              <div className="space-y-2.5">
                <Label htmlFor="email" className="font-medium">
                  Email address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={isLoading}
                  className={cn("h-10", errors.email ? "border-destructive" : "")}
                />
                {errors.email && <p className="text-xs text-destructive font-medium">{errors.email}</p>}
              </div>

              <div className="space-y-2.5">
                <Label htmlFor="password1" className="font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password1"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={formData.password1}
                    onChange={(e) => setFormData({ ...formData, password1: e.target.value })}
                    disabled={isLoading}
                    className={cn("h-10 pr-10", errors.password1 ? "border-destructive" : "")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password1 && <p className="text-xs text-destructive font-medium">{errors.password1}</p>}

                {/* Password strength indicator */}
                {formData.password1 && (
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-1">
                      {[...Array(4)].map((_, i) => (
                        <div
                          key={i}
                          className={cn(
                            "h-1 flex-1 rounded-full",
                            i < passwordStrength.met ? strengthColor.replace("text", "bg") : "bg-muted",
                          )}
                        />
                      ))}
                    </div>
                    <p className={cn("text-xs font-medium", strengthColor)}>
                      {passwordStrength.met >= 4
                        ? "Strong password"
                        : passwordStrength.met >= 2
                          ? "Medium strength"
                          : "Weak password"}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {Object.entries({
                        "8+ chars": passwordChecks.length,
                        Uppercase: passwordChecks.uppercase,
                        Lowercase: passwordChecks.lowercase,
                        Number: passwordChecks.number,
                      }).map(([label, met]) => (
                        <div key={label} className="flex items-center gap-1.5 text-xs">
                          {met ? (
                            <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                          ) : (
                            <X className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                          )}
                          <span className={met ? "text-foreground font-medium" : "text-muted-foreground"}>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <Label htmlFor="password2" className="font-medium">
                  Confirm password
                </Label>
                <Input
                  id="password2"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password2}
                  onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
                  disabled={isLoading}
                  className={cn("h-10", errors.password2 ? "border-destructive" : "")}
                />
                {errors.password2 && <p className="text-xs text-destructive font-medium">{errors.password2}</p>}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 pt-2">
              <Button type="submit" className="w-full h-10 text-base font-semibold" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
