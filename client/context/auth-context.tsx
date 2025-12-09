"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"
import type { User, LoginDto, RegisterDto, CompleteProfileDto, UpdateUserDto } from "@/types"
import { authService } from "@/services/auth"
import { useToast } from "@/hooks/use-toast"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (data: LoginDto) => Promise<void>
  register: (data: RegisterDto) => Promise<void>
  logout: () => void
  completeProfile: (data: CompleteProfileDto) => Promise<void>
  updateProfile: (data: UpdateUserDto) => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const publicPaths = ["/login", "/register", "/"]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getMe()
      setUser(userData)
      localStorage.setItem("user", JSON.stringify(userData))
    } catch {
      setUser(null)
      localStorage.removeItem("token")
      localStorage.removeItem("user")
    }
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token")
      const storedUser = localStorage.getItem("user")

      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser))
          await refreshUser()
        } catch {
          localStorage.removeItem("token")
          localStorage.removeItem("user")
        }
      }
      setIsLoading(false)
    }
    initAuth()
  }, [refreshUser])

  useEffect(() => {
    if (isLoading) return

    const isPublicPath = publicPaths.includes(pathname)

    if (!user && !isPublicPath) {
      router.push("/login")
    } else if (user && (pathname === "/login" || pathname === "/register")) {
      // Redirect based on profile completion and role
      if (!user.phone || !user.city) {
        router.push("/onboarding")
      } else if (user.role === "Provider") {
        router.push("/provider/dashboard")
      } else {
        router.push("/user/dashboard")
      }
    }
  }, [user, isLoading, pathname, router])

  const login = async (data: LoginDto) => {
    try {
      const response = await authService.login(data)
      localStorage.setItem("token", response.token)
      localStorage.setItem("user", JSON.stringify(response.user))
      setUser(response.user)

      toast({ title: "Welcome back!", description: "Login successful." })

      if (!response.user.phone || !response.user.city) {
        router.push("/onboarding")
      } else if (response.user.role === "Provider") {
        router.push("/provider/dashboard")
      } else {
        router.push("/user/dashboard")
      }
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Login failed"
      toast({ title: "Error", description: message, variant: "destructive" })
      throw error
    }
  }

  const register = async (data: RegisterDto) => {
    try {
      const response = await authService.register(data)
      localStorage.setItem("token", response.token)
      localStorage.setItem("user", JSON.stringify(response.user))
      setUser(response.user)

      toast({ title: "Account created!", description: "Please complete your profile." })
      router.push("/onboarding")
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Registration failed"
      toast({ title: "Error", description: message, variant: "destructive" })
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    router.push("/login")
    toast({ title: "Logged out", description: "See you soon!" })
  }

  const completeProfile = async (data: CompleteProfileDto) => {
    try {
      const updatedUser = await authService.completeProfile(data)
      localStorage.setItem("user", JSON.stringify(updatedUser))
      setUser(updatedUser)

      toast({ title: "Profile completed!", description: "Welcome to Food Finder." })

      if (updatedUser.role === "Provider") {
        router.push("/provider/dashboard")
      } else {
        router.push("/user/dashboard")
      }
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to complete profile"
      toast({ title: "Error", description: message, variant: "destructive" })
      throw error
    }
  }

  const updateProfile = async (data: UpdateUserDto) => {
    try {
      const updatedUser = await authService.updateMe(data)
      localStorage.setItem("user", JSON.stringify(updatedUser))
      setUser(updatedUser)
      toast({ title: "Profile updated!", description: "Your changes have been saved." })
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to update profile"
      toast({ title: "Error", description: message, variant: "destructive" })
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        completeProfile,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
