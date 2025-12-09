"use client"

import { cn } from "@/lib/utils"
import { Bot, User } from "lucide-react"
import type { AiMessage } from "@/services/ai"

interface ChatMessageProps {
  message: AiMessage
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div
      className={cn("flex gap-2 animate-in fade-in slide-in-from-bottom duration-300", isUser && "flex-row-reverse")}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-primary" : "bg-accent/10 border border-accent/20",
        )}
      >
        {isUser ? <User className="h-4 w-4 text-primary-foreground" /> : <Bot className="h-4 w-4 text-accent" />}
      </div>
      <div
        className={cn(
          "max-w-[75%] rounded-lg px-3 py-2 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground font-medium"
            : "bg-muted text-foreground border border-border/50",
        )}
      >
        {message.content}
      </div>
    </div>
  )
}
