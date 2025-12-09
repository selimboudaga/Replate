"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Minus, Plus, Loader2, AlertCircle } from "lucide-react"
import type { FoodPost } from "@/types"

interface ReservationModalProps {
  open: boolean
  onClose: () => void
  post: FoodPost | null
  onSubmit: (data: { foodPostId: number; quantityReserved: number; description?: string }) => Promise<void>
}

export function ReservationModal({ open, onClose, post, onSubmit }: ReservationModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const availableQty = post ? post.quantity - post.quantityReserved : 0

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta
    if (newQty >= 1 && newQty <= availableQty) {
      setQuantity(newQty)
      setError("")
    }
  }

  const handleSubmit = async () => {
    if (!post) return

    if (quantity > availableQty) {
      setError(`Not enough quantity available. You requested ${quantity} but only ${availableQty} items available.`)
      return
    }

    setIsLoading(true)
    setError("")

    try {
      await onSubmit({
        foodPostId: post.id,
        quantityReserved: quantity,
        description: notes || undefined,
      })
      onClose()
      setQuantity(1)
      setNotes("")
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to create reservation"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onClose()
    setQuantity(1)
    setNotes("")
    setError("")
  }

  if (!post) return null

  const totalPrice = (post.price * quantity).toFixed(2)

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl">Reserve Food</DialogTitle>
          <DialogDescription className="text-base">
            {post.title} from {post.providerName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-6">
          {/* Quantity selector */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="font-semibold">Quantity</Label>
              <span className="text-sm text-muted-foreground">{availableQty} available</span>
            </div>
            <div className="flex items-center justify-center gap-4 bg-muted/30 rounded-lg p-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                className="h-10 w-10"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-16 text-center text-3xl font-bold text-primary">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= availableQty}
                className="h-10 w-10"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2.5">
            <Label htmlFor="notes" className="font-semibold">
              Special requests (optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Any dietary notes or special requests..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="resize-none border-border/50"
            />
          </div>

          {/* Price summary */}
          <div className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-border/30 p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground font-medium">Price per item</span>
              <span className="font-semibold">${post.price.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground font-medium">Quantity</span>
              <span className="font-semibold">×{quantity}</span>
            </div>
            <div className="border-t border-border/30 pt-3 flex items-center justify-between">
              <span className="font-bold text-foreground">Total</span>
              <span className="text-2xl font-bold text-primary">${totalPrice}</span>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 rounded-lg bg-destructive/10 border border-destructive/20 p-3">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <span className="text-sm text-destructive font-medium">{error}</span>
            </div>
          )}
        </div>

        <DialogFooter className="gap-3 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1 bg-transparent">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading} className="flex-1">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Reserving...
              </>
            ) : (
              `Reserve for $${totalPrice}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
