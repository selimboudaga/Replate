"use client"

import { useState } from "react"
import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { UtensilsCrossed, Loader2, User, ChefHat, MapPin, Phone } from "lucide-react"
import { cn } from "@/lib/utils"

type Role = "User" | "Provider"

export default function OnboardingPage() {
  const { completeProfile, user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    phone: "",
    city: "",
    role: "" as Role | "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required"
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2)
    }
  }

  const handleSubmit = async () => {
    if (!formData.role) {
      setErrors({ role: "Please select a role" })
      return
    }

    setIsLoading(true)
    try {
      await completeProfile({
        phone: formData.phone,
        city: formData.city,
        role: formData.role,
      })
    } catch {
      // Error handling is done in AuthContext
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
            <UtensilsCrossed className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Welcome, {user?.name || "Friend"}!</h1>
          <p className="text-muted-foreground">Let's complete your profile</p>
        </div>

        {/* Progress */}
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className={cn("h-2 w-16 rounded-full transition-colors", step >= 1 ? "bg-primary" : "bg-muted")} />
          <div className={cn("h-2 w-16 rounded-full transition-colors", step >= 2 ? "bg-primary" : "bg-muted")} />
        </div>

        <Card className="border-border/50 shadow-xl">
          {step === 1 ? (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Contact Information</CardTitle>
                <CardDescription>Help providers and customers reach you</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={cn("pl-10", errors.phone && "border-destructive")}
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="city"
                      type="text"
                      placeholder="San Francisco"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className={cn("pl-10", errors.city && "border-destructive")}
                    />
                  </div>
                  {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
                </div>
              </CardContent>

              <CardFooter>
                <Button onClick={handleNext} className="w-full">
                  Continue
                </Button>
              </CardFooter>
            </>
          ) : (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Choose Your Role</CardTitle>
                <CardDescription>How will you use Food Finder?</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "User" })}
                  className={cn(
                    "flex w-full items-start gap-4 rounded-lg border-2 p-4 text-left transition-all hover:bg-muted/50",
                    formData.role === "User" ? "border-primary bg-primary/5" : "border-border",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                      formData.role === "User" ? "bg-primary" : "bg-muted",
                    )}
                  >
                    <User
                      className={cn(
                        "h-6 w-6",
                        formData.role === "User" ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">I'm a Food Consumer</h3>
                    <p className="text-sm text-muted-foreground">
                      Find discounted food from local restaurants and bakeries
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "Provider" })}
                  className={cn(
                    "flex w-full items-start gap-4 rounded-lg border-2 p-4 text-left transition-all hover:bg-muted/50",
                    formData.role === "Provider" ? "border-primary bg-primary/5" : "border-border",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                      formData.role === "Provider" ? "bg-primary" : "bg-muted",
                    )}
                  >
                    <ChefHat
                      className={cn(
                        "h-6 w-6",
                        formData.role === "Provider" ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">I'm a Food Provider</h3>
                    <p className="text-sm text-muted-foreground">
                      Sell surplus food and reduce waste from your business
                    </p>
                  </div>
                </button>

                {errors.role && <p className="text-center text-xs text-destructive">{errors.role}</p>}
              </CardContent>

              <CardFooter className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleSubmit} className="flex-1" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Completing...
                    </>
                  ) : (
                    "Get Started"
                  )}
                </Button>
              </CardFooter>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
