"use client";

import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { FoodPostCard } from "@/components/common/food-post-card";
import { ReservationModal } from "@/components/modals/reservation-modal";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { SlidersHorizontal, Search, X, UtensilsCrossed } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { foodPostsService } from "@/services/food-posts";
import { savedPostsService } from "@/services/saved-posts";
import { reservationsService } from "@/services/reservations";
import type { FoodPost, FoodType, FoodPostFilters } from "@/types";
import { useAuth } from "@/context/auth-context";

export default function UserDashboardPage() {
  const { toast } = useToast();
  const { user } = useAuth();

  // DATA STATES
  const [posts, setPosts] = useState<FoodPost[]>([]);
  const [foodTypes, setFoodTypes] = useState<FoodType[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  // FILTER STATES
  const [filters, setFilters] = useState<FoodPostFilters>({
    foodType: undefined,
    location: undefined,
    minPrice: 0,
    maxPrice: 100,
    search: "",
  });

  const [priceRange, setPriceRange] = useState([0, 100]);
  const [searchQuery, setSearchQuery] = useState("");

  // MODAL STATES
  const [selectedPost, setSelectedPost] = useState<FoodPost | null>(null);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // LOAD DATA WHEN FILTERS CHANGE
  useEffect(() => {
    const loadData = async () => {
      try {
        const [postsData, typesData, savedData] = await Promise.all([
          foodPostsService.getAll(filters),
          foodPostsService.getFoodTypes(),
          savedPostsService.getAll(),
        ]);

        setPosts(postsData);
        setFoodTypes(typesData);
        setSavedPostIds(new Set(savedData.map((s) => s.foodPostId)));
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load food posts",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [filters, toast]);

  // SAVE / UNSAVE POST
  const handleSavePost = async (postId: number) => {
    try {
      if (!user) {
        return toast({
          title: "Error",
          description: "You must be logged in to save posts.",
          variant: "destructive",
        });
      }

      if (savedPostIds.has(postId)) {
        await savedPostsService.unsave(postId, user.id);
        setSavedPostIds((prev) => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
        toast({ title: "Removed from saved" });
      } else {
        await savedPostsService.save(postId, user.id);
        setSavedPostIds((prev) => new Set(prev).add(postId));
        toast({ title: "Saved!" });
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to update saved posts",
        variant: "destructive",
      });
    }
  };

  // RESERVE HANDLER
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

    try {
      await reservationsService.create({ ...data, userId: user.id });

      toast({
        title: "Reservation created!",
        description: "Check your reservations for pickup details.",
      });

      const updated = await foodPostsService.getAll(filters);
      setPosts(updated);
    } catch {
      toast({
        title: "Error",
        description: "Failed to create reservation",
        variant: "destructive",
      });
    }
  };

  const activeFiltersCount = [
    filters.foodType,
    filters.location,
    filters.minPrice !== 0,
    filters.maxPrice !== 100,
    filters.search,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setFilters({
      foodType: undefined,
      location: undefined,
      minPrice: 0,
      maxPrice: 100,
      search: "",
    });

    setPriceRange([0, 100]);
    setSearchQuery("");
  };

  if (isLoading) {
    return (
      <MainLayout title="Browse Food">
        <div className="flex h-[60vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Browse Food">
      {/* SEARCH + FILTERS */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search food, providers, locations…"
            value={searchQuery}
            onChange={(e) => {
              const value = e.target.value;
              setSearchQuery(value);

              setFilters((prev) => ({
                ...prev,
                search: value || undefined,
              }));
            }}
            className="pl-10 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2">
  <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
    <SheetTrigger asChild>
      <Button variant="outline" className="gap-2 bg-transparent">
        <SlidersHorizontal className="h-4 w-4" />
        Filters
        {activeFiltersCount > 0 && (
          <Badge className="ml-1 h-5 w-5 rounded-full p-0 bg-primary text-white">
            {activeFiltersCount}
          </Badge>
        )}
      </Button>
    </SheetTrigger>

    <SheetContent
      side="right"
      className="bg-white dark:bg-gray-900 w-[320px] p-6 rounded-l-2xl shadow-xl overflow-y-auto"
    >
      <SheetHeader className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
        <SheetTitle className="text-lg font-bold">Filter Food Posts</SheetTitle>
      </SheetHeader>

      <div className="space-y-6">

        {/* FOOD TYPE */}
        <div className="space-y-1">
          <Label className="font-semibold text-gray-700 dark:text-gray-300">
            Food Type
          </Label>
          <Select
            value={filters.foodType?.toString() || "all"}
            onValueChange={(v) =>
              setFilters((prev) => ({
                ...prev,
                foodType: v === "all" ? undefined : Number(v),
              }))
            }
          >
            <SelectTrigger className="rounded-lg border-gray-300 dark:border-gray-700 hover:border-primary">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border dark:border-gray-700">
              <SelectItem value="all">All</SelectItem>
              {foodTypes.map((type) => (
                <SelectItem
                  key={type.id}
                  value={type.id.toString()}
                  className="hover:bg-primary/10"
                >
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* LOCATION */}
        <div className="space-y-1">
          <Label className="font-semibold text-gray-700 dark:text-gray-300">
            Location
          </Label>
          <Input
            placeholder="Enter location…"
            value={filters.location || ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                location: e.target.value || undefined,
              }))
            }
            className="rounded-lg border-gray-300 dark:border-gray-700 hover:border-primary"
          />
        </div>

        {/* PRICE RANGE */}
        <div className="space-y-2">
          <Label className="font-semibold text-gray-700 dark:text-gray-300">
            Price Range: {priceRange[0]} TND – {priceRange[1]} TND
          </Label>
          <Slider
            min={0}
            max={100}
            step={5}
            value={priceRange}
            onValueChange={(value) => {
              setPriceRange(value);
              setFilters((prev) => ({
                ...prev,
                minPrice: value[0],
                maxPrice: value[1],
              }));
            }}
          />
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            className="flex-1 rounded-lg border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={clearFilters}
          >
            Clear All
          </Button>
          <Button
            className="flex-1 rounded-lg bg-primary hover:bg-primary/90 text-white"
            onClick={() => setIsFilterOpen(false)}
          >
            Apply
          </Button>
        </div>
      </div>
    </SheetContent>
  </Sheet>

  {activeFiltersCount > 0 && (
    <Button variant="ghost" size="icon" onClick={clearFilters}>
      <X className="h-4 w-4" />
    </Button>
  )}
</div>

      </div>

      {/* RESULTS COUNT */}
      <p className="mb-4 text-sm text-muted-foreground">
        {posts.length} food posts available
      </p>

      {/* POSTS GRID */}
      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <UtensilsCrossed className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-lg font-semibold">No food posts found</h3>
          <p className="mb-4 text-muted-foreground">
            Try adjusting your filters or search query
          </p>
          <Button variant="outline" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {posts.map((post) => (
            <FoodPostCard
              buttonText="Reserve Now"
              key={post.id}
              post={post}
              isSaved={savedPostIds.has(post.id)}
              onSave={handleSavePost}
              onReserve={(post) => {
                setSelectedPost(post);
                setIsReserveModalOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* RESERVATION MODAL */}
      <ReservationModal
        open={isReserveModalOpen}
        post={selectedPost}
        onSubmit={handleReserve}
        onClose={() => {
          setIsReserveModalOpen(false);
          setSelectedPost(null);
        }}
      />
    </MainLayout>
  );
}
