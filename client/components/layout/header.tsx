"use client"

import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Menu, Search, Bell, MessageCircle } from "lucide-react"

interface HeaderProps {
  title: string
  onMenuClick?: () => void
  onChatOpen?: () => void
  showSearch?: boolean
  searchValue?: string
  onSearchChange?: (value: string) => void
}

export function Header({
  title,
  onMenuClick,
  onChatOpen,
  showSearch = false,
  searchValue = "",
  onSearchChange,
}: HeaderProps) {
  const { user } = useAuth()

  return (
    <header className="flex h-20 items-center justify-between border-b border-border bg-card px-6 py-4 shadow-sm">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden hover:bg-muted" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {showSearch && (
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="w-72 border-border/50 bg-muted/30 pl-10 focus:bg-background"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>
        )}

        {user?.role === "User" && (
          <Button variant="ghost" size="icon" className="hover:bg-muted">
            <MessageCircle className="h-5 w-5" />
          </Button>
        )}

        <Button variant="ghost" size="icon" className="hover:bg-muted relative">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 bg-accent rounded-full"></span>
        </Button>
      </div>
    </header>
  )
}
