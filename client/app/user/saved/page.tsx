"use client";

import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { FoodPostCard } from "@/components/common/food-post-card";
import { ReservationModal } from "@/components/modals/reservation-modal";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { Bookmark } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { savedPostsService } from "@/services/saved-posts";
import { reservationsService } from "@/services/reservations";
import { foodPostsService } from "@/services/food-posts";
import type { FoodPost, SavedPost } from "@/types";
import { useAuth } from "@/context/auth-context";

export default function UserSavedPostsPage() {
  const { toast } = useToast();
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<FoodPost | null>(null);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadSavedPosts();
  }, []);

  const loadSavedPosts = async () => {
    try {
      const savedData = await savedPostsService.getAll();
      const foodPosts = await Promise.all(
        savedData.map((saved) => foodPostsService.getById(saved.foodPostId))
      );
      const enrichedSavedPosts = savedData.map((saved, i) => ({
        ...saved,
        foodPost: foodPosts[i],
      }));
      setSavedPosts(enrichedSavedPosts);
    } catch {
      toast({
        title: "Error",
        description: "Failed to load saved posts",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsave = async (postId: number) => {
    try {
      if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to make a reservation",
        variant: "destructive",
      });
      return;
    }
      await savedPostsService.unsave(postId,user.id);
      setSavedPosts((prev) => prev.filter((sp) => sp.foodPostId !== postId));
      toast({ title: "Removed from saved" });
    } catch {
      toast({
        title: "Error",
        description: "Failed to remove from saved",
        variant: "destructive",
      });
    }
  };

  const handleReserve = async (data: {
    foodPostId: number;
    quantityReserved: number;
    description?: string;
  }) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to make a reservation",
        variant: "destructive",
      });
      return;
    }
    await reservationsService.create({
      ...data,
      userId: user.id,
    });
    toast({
      title: "Reservation created!",
      description: "Check your reservations page for pickup details.",
    });
    // Refresh saved posts to update availability
    loadSavedPosts();
  };

  if (isLoading) {
    return (
      <MainLayout title="Saved Posts">
        <div className="flex h-[60vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Saved Posts">
      {savedPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Bookmark className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-lg font-semibold">No saved posts yet</h3>
          <p className="text-muted-foreground">
            Save food posts you're interested in to find them here later
          </p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            {savedPosts.length} saved post{savedPosts.length !== 1 ? "s" : ""}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedPosts
              .filter((saved) => saved.foodPost) // only keep posts that exist
              .map((saved) => (
                <FoodPostCard
                buttonText="Reserve Now"
                  key={saved.id}
                  post={saved.foodPost!} // non-null after filter
                  isSaved={true}
                  onSave={handleUnsave}
                  onReserve={(post) => {
                    setSelectedPost(post);
                    setIsReserveModalOpen(true);
                  }}
                />
              ))}
          </div>
        </>
      )}

      {/* Reservation Modal */}
      <ReservationModal
        open={isReserveModalOpen}
        onClose={() => {
          setIsReserveModalOpen(false);
          setSelectedPost(null);
        }}
        post={selectedPost}
        onSubmit={handleReserve}
      />
    </MainLayout>
  );
}
