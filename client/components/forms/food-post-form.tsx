"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Upload, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { foodPostsService } from "@/services/food-posts"
import { cloudinaryService } from "@/services/cloudinary"
import { useAuth } from "@/context/auth-context"
import type { FoodPost, FoodType, CreateFoodPostDto, UpdateFoodPostDto } from "@/types"
import Image from "next/image"

interface FoodPostFormProps {
  open: boolean
  onClose: () => void
  post?: FoodPost | null
  onSuccess: () => void
}

export function FoodPostForm({ open, onClose, post, onSuccess }: FoodPostFormProps) {
  const { toast } = useToast()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isUploadingImages, setIsUploadingImages] = useState(false)
  const [foodTypes, setFoodTypes] = useState<FoodType[]>([])
  const [images, setImages] = useState<string[]>([])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    foodTypeId: "",
    price: "",
    pickupLocation: "",
    quantity: "",
    expiryTime: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isEditing = !!post

  useEffect(() => {
    const loadFoodTypes = async () => {
      try {
        const types = await foodPostsService.getFoodTypes()
        setFoodTypes(types)
      } catch {
        toast({
          title: "Error",
          description: "Failed to load food types",
          variant: "destructive",
        })
      }
    }
    loadFoodTypes()
  }, [toast])

  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title,
        description: post.description || "",
        foodTypeId: post.foodTypeId.toString(),
        price: post.price.toString(),
        pickupLocation: post.pickupLocation,
        quantity: post.quantity.toString(),
        expiryTime: new Date(post.expiryTime).toISOString().slice(0, 16),
      })
      setImages(post.imageUrl || [])
    } else {
      setFormData({
        title: "",
        description: "",
        foodTypeId: "",
        price: "",
        pickupLocation: "",
        quantity: "",
        expiryTime: "",
      })
      setImages([])
    }
    setErrors({})
  }, [post, open])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setIsUploadingImages(true)
    try {
      const uploadedUrls = await cloudinaryService.uploadMultiple(Array.from(files))
      setImages((prev) => [...prev, ...uploadedUrls])
      toast({
        title: "Success",
        description: `${uploadedUrls.length} image(s) uploaded to Cloudinary`,
      })
    } catch (error) {
      console.error("[v0] Image upload error:", error)
      toast({
        title: "Error",
        description: "Failed to upload images. Please check your Cloudinary configuration.",
        variant: "destructive",
      })
    } finally {
      setIsUploadingImages(false)
    }
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = "Title is required"
    if (!formData.foodTypeId) newErrors.foodTypeId = "Food type is required"
    if (!formData.price || Number.parseFloat(formData.price) <= 0) newErrors.price = "Valid price is required"
    if (!formData.pickupLocation.trim()) newErrors.pickupLocation = "Pickup location is required"
    if (!formData.quantity || Number.parseInt(formData.quantity) <= 0) newErrors.quantity = "Valid quantity is required"
    if (!formData.expiryTime) newErrors.expiryTime = "Expiry time is required"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    try {
      if (isEditing && post) {
        const updateData: UpdateFoodPostDto = {
          title: formData.title,
          description: formData.description || undefined,
          price: Number.parseFloat(formData.price),
          pickupLocation: formData.pickupLocation,
          quantity: Number.parseInt(formData.quantity),
          expiryTime: new Date(formData.expiryTime).toISOString(),
          imageUrl: images,
        }
        await foodPostsService.update(post.id, updateData)
        toast({ title: "Post updated successfully" })
      } else {
        const createData: CreateFoodPostDto = {
          title: formData.title,
          description: formData.description || undefined,
          foodTypeId: Number.parseInt(formData.foodTypeId),
          price: Number.parseFloat(formData.price),
          pickupLocation: formData.pickupLocation,
          quantity: Number.parseInt(formData.quantity),
          expiryTime: new Date(formData.expiryTime).toISOString(),
          imageUrl: images,
        }
        await foodPostsService.create(createData, user.id)
        toast({ title: "Post created successfully" })
      }
      onSuccess()
      onClose()
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to save post"
      toast({ title: "Error", description: message, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Food Post" : "Create New Post"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update your food listing details" : "Add a new food listing to reduce waste"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Fresh Margherita Pizza"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your food item..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          {/* Food Type */}
          <div className="space-y-2">
            <Label>Food Type *</Label>
            <Select
              value={formData.foodTypeId}
              onValueChange={(value) => setFormData({ ...formData, foodTypeId: value })}
              disabled={isEditing}
            >
              <SelectTrigger className={errors.foodTypeId ? "border-destructive" : ""}>
                <SelectValue placeholder="Select food type" />
              </SelectTrigger>
              <SelectContent>
                {foodTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.foodTypeId && <p className="text-xs text-destructive">{errors.foodTypeId}</p>}
          </div>

          {/* Price and Quantity */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price ($) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="9.99"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className={errors.price ? "border-destructive" : ""}
              />
              {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                placeholder="10"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className={errors.quantity ? "border-destructive" : ""}
              />
              {errors.quantity && <p className="text-xs text-destructive">{errors.quantity}</p>}
            </div>
          </div>

          {/* Pickup Location */}
          <div className="space-y-2">
            <Label htmlFor="pickupLocation">Pickup Location *</Label>
            <Input
              id="pickupLocation"
              placeholder="123 Main St, Downtown"
              value={formData.pickupLocation}
              onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
              className={errors.pickupLocation ? "border-destructive" : ""}
            />
            {errors.pickupLocation && <p className="text-xs text-destructive">{errors.pickupLocation}</p>}
          </div>

          {/* Expiry Time */}
          <div className="space-y-2">
            <Label htmlFor="expiryTime">Expiry Time *</Label>
            <Input
              id="expiryTime"
              type="datetime-local"
              value={formData.expiryTime}
              onChange={(e) => setFormData({ ...formData, expiryTime: e.target.value })}
              className={errors.expiryTime ? "border-destructive" : ""}
            />
            {errors.expiryTime && <p className="text-xs text-destructive">{errors.expiryTime}</p>}
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Images</Label>
            <div className="grid grid-cols-3 gap-2">
              {images.map((url, index) => (
                <div
                  key={index}
                  className="relative aspect-square rounded-lg border border-border overflow-hidden bg-muted"
                >
                  <Image src={url || "/placeholder.svg"} alt={`Image ${index + 1}`} fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground hover:bg-destructive/90"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-muted/50 transition-colors disabled:opacity-50">
                {isUploadingImages ? (
                  <Loader2 className="mb-1 h-6 w-6 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Upload className="mb-1 h-6 w-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Add</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={isUploadingImages}
                />
              </label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading || isUploadingImages}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || isUploadingImages}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Updating..." : "Creating..."}
              </>
            ) : isEditing ? (
              "Update Post"
            ) : (
              "Create Post"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
