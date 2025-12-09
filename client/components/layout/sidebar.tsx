"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  LayoutDashboard,
  UtensilsCrossed,
  Bookmark,
  Calendar,
  User,
  LogOut,
  ChefHat,
  MessageCircle,
} from "lucide-react"

const userNavItems = [
  { href: "/user/dashboard", label: "Browse Food", icon: UtensilsCrossed },
  { href: "/user/reservations", label: "My Reservations", icon: Calendar },
  { href: "/user/saved", label: "Saved Posts", icon: Bookmark },
  { href: "/user/profile", label: "Profile", icon: User },
]

const providerNavItems = [
  { href: "/provider/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/provider/posts", label: "My Posts", icon: ChefHat },
  { href: "/provider/profile", label: "Profile", icon: User },
]

interface SidebarProps {
  onChatOpen?: () => void
}

export function Sidebar({ onChatOpen }: SidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const navItems = user?.role === "Provider" ? providerNavItems : userNavItems

  return (
    <aside className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-20 items-center gap-3 border-b border-sidebar-border px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shadow-md">
          <UtensilsCrossed className="h-6 w-6 text-primary-foreground" />
        </div>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-sidebar-foreground">Replate</h1>
          <p className="text-xs font-medium text-sidebar-foreground/60">
            {user?.role === "Provider" ? "Provider" : "Consumer"}
          </p>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-6">
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-4">
        {user?.role === "User" && (
          <Button
            variant="outline"
            className="mb-4 w-full justify-start gap-2 border-sidebar-border/50 bg-sidebar-accent/30 text-sidebar-primary hover:bg-sidebar-accent/60"
            onClick={onChatOpen}
          >
            <MessageCircle className="h-4 w-4" />
            <span>AI Assistant</span>
          </Button>
        )}

        <div className="mb-4 rounded-lg bg-sidebar-accent/40 p-4">
          <p className="text-sm font-semibold text-sidebar-foreground">{user?.name || user?.email}</p>
          <p className="mt-1 text-xs text-sidebar-foreground/60">{user?.city || "No city set"}</p>
        </div>

        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  )
}
