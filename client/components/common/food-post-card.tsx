"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  MapPin,
  Bookmark,
  BookmarkCheck,
  ShoppingBag,
  Phone,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FoodPost } from "@/types";
import Link from "next/link";

interface FoodPostCardProps {
  post: FoodPost;
  isSaved?: boolean;
  onSave?: (postId: number) => void;
  onReserve?: (post: FoodPost) => void;
  buttonText?: string;
}

export function FoodPostCard({
  post,
  isSaved = false,
  onSave,
  onReserve,
  buttonText,
}: FoodPostCardProps) {
  const [imageError, setImageError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isExpired = new Date(post.expiryTime) < new Date();
  const availableQty = post.quantity - post.quantityReserved;
  const isAvailable = post.isAvailable && availableQty > 0 && !isExpired;

  const formatExpiry = (date: string) => {
    const expiry = new Date(date);
    const diff = expiry.getTime() - Date.now();
    if (diff < 0) return "Expired";

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);

    if (h > 24) return `${Math.floor(h / 24)}d left`;
    if (h > 0) return `${h}h ${m}m left`;
    return `${m}m left`;
  };

  // Image rotation effect on hover
  useEffect(() => {
    if (isHovered && post.imageUrl && post.imageUrl.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % post.imageUrl.length);
      }, 1000); // 1 second delay
    } else {
      setCurrentImageIndex(0);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isHovered, post.imageUrl]);

  const imageUrl =
    post.imageUrl?.[currentImageIndex] ||
    `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(
      post.title
    )}`;

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg",
        !isAvailable && "opacity-60"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image */}
      <div className="relative aspect-video overflow-hidden rounded-b-none">
        <Image
          src={imageError ? "/placeholder.svg" : imageUrl}
          alt={post.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          onError={() => setImageError(true)}
        />

        {/* Top-left badge */}
        <div className="absolute left-3 top-3">
          {isExpired && <Badge variant="destructive">Expired</Badge>}
          {!isExpired && !isAvailable && (
            <Badge className="bg-muted text-foreground">Sold Out</Badge>
          )}
        </div>

        {/* Save button */}
        {onSave && (
          <Button
            size="icon"
            variant="secondary"
            className={`absolute right-3 top-3 size-11 rounded-full ${
              isSaved ? "bg-[#91db8a]/80 " : "bg-white/80"
            }  backdrop-blur hover:bg-white`}
            onClick={(e) => {
              e.stopPropagation();
              onSave(post.id);
            }}
          >
            {isSaved ? (
              <BookmarkCheck className=" size-5 text-primary font-thin" />
            ) : (
              <Bookmark className=" size-5 font-thin" />
            )}
          </Button>
        )}

        {/* Expiry timer */}
        {!isExpired && (
          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
            <Clock className="h-4 w-4" />
            {formatExpiry(post.expiryTime)}
          </div>
        )}
      </div>

      {/* Content */}
      <CardContent className=" px-4 pt-2 pb-2">
        <div className="flex items-start justify-between">
          <h3 className="font-semibold leading-tight line-clamp-2">
            {post.title}
          </h3>
          <span className="text-lg font-bold text-primary">
            {post.price.toFixed(2)}TND
          </span>
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          {post.providerName}
        </p>

        <div className="mt-3 space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="line-clamp-1">{post.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-primary" />
            <span>
              {availableQty} {availableQty === 1 ? "item" : "items"} left
            </span>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Phone className="h-4 w-4 text-primary" />
            <a href={`tel:${post.providerPhone}`}>
              <span className="hover:underline text-base text-primary font-semibold">
                {post.providerPhone}
              </span>
            </a>
          </div>
        </div>
      </CardContent>

      {/* Footer */}
      <CardFooter className="px-4 pt-0">
        {buttonText === "Reserve Now" ? (
          <Button
            className="w-full text-sm font-medium"
            disabled={!isAvailable}
            onClick={() => onReserve?.(post)}
          >
            {isAvailable ? buttonText : "Unavailable"}
          </Button>
        ) : (
          <Link className=" w-full" href={`/provider/posts/${post.id}/reservations`}>
            <Button className="w-full flex text-sm font-medium">
              <Eye className="mr-2 h-4 w-4" />
              View Reservations
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
