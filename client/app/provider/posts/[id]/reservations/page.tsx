"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/main-layout";
import { LoadingSpinner } from "@/components/common/loading-spinner";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  User,
  Tags,
  DollarSign,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { foodPostsService } from "@/services/food-posts";
import { reservationsService } from "@/services/reservations";
import type { FoodPost, Reservation, ReservationStatus } from "@/types";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  ReservationStatus,
  { label: string; color: string; icon: any }
> = {
  Reserved: {
    label: "Reserved",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    icon: Clock,
  },
  "Picked-up": {
    label: "Picked Up",
    color: "bg-green-500/10 text-green-600 border-green-500/20",
    icon: CheckCircle2,
  },
  Cancelled: {
    label: "Cancelled",
    color: "bg-red-500/10 text-red-600 border-red-500/20",
    icon: XCircle,
  },
};

export default function PostReservationsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const postId = Number(params.id);
  const [post, setPost] = useState<FoodPost | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingReservation, setUpdatingReservation] = useState<{
    id: number;
    status: ReservationStatus;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        const [postData, reservationsData] = await Promise.all([
          foodPostsService.getById(postId),
          reservationsService.getByFoodPost(postId),
        ]);
        setPost(postData);
        setReservations(reservationsData);
      } catch {
        toast({
          title: "Error",
          description: "Failed to load data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [postId]);

  const filteredReservations = reservations.filter(
    (r) => statusFilter === "all" || r.status === statusFilter
  );

  const handleStatusChange = async () => {
    if (!updatingReservation) return;

    setIsUpdating(true);
    try {
      await reservationsService.update(updatingReservation.id, {
        status: updatingReservation.status,
      });
      toast({ title: `Status updated to ${updatingReservation.status}` });
      location.reload();
    } catch {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
      setUpdatingReservation(null);
    }
  };

  if (isLoading) {
    return (
      <MainLayout title="Reservations">
        <div className="flex h-[60vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  if (!post) {
    return (
      <MainLayout title="Reservations">
        <p className="text-center py-16 text-muted-foreground">
          Post not found
        </p>
      </MainLayout>
    );
  }

  return (
    <MainLayout title={`Reservations: ${post.title}`}>
      {/* Back */}
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => router.push("/provider/posts")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Posts
      </Button>

      {/* ⭐ POST DETAILS */}
      <Card className="mb-6 h-64 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* IMAGE SECTION */}
          <div className="h-full bg-muted">
            {post.imageUrl?.[0] ? (
              <img
                src={post.imageUrl[0]}
                alt={post.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No Image
              </div>
            )}
          </div>

          {/* INFO SECTION */}
          <CardContent className="col-span-2 p-4 md:p-6 overflow-y-auto">
            {/* TITLE */}
            <h1 className="text-lg md:text-xl font-bold mb-2 line-clamp-1">
              {post.title}
            </h1>

            {/* DESCRIPTION */}
            <p className="text-muted-foreground mb-3 line-clamp-2 text-sm md:text-base">
              {post.description}
            </p>

            {/* METADATA ROW */}
            <div className="flex flex-wrap gap-3 text-xs md:text-sm mb-4">
              

              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                {post.pickupLocation}
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Expires: {new Date(post.expiryTime).toLocaleString()}
              </div>
            </div>

            {/* GRID INFO */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Price</p>
                <p className="font-semibold">${post.price.toFixed(2)}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Available</p>
                <p className="font-semibold text-primary">
                  {post.availableQuantity}
                </p>
              </div>

              <div>
                <p className="text-muted-foreground">Reserved</p>
                <p className="font-semibold">{post.quantityReserved}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Provider</p>
                <p className="font-semibold flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" />
                  {post.providerPhone}
                </p>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* ⭐ RESERVATIONS */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredReservations.length} reservation
          {filteredReservations.length !== 1 && "s"}
        </p>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Reserved">Reserved</SelectItem>
            <SelectItem value="Picked-up">Picked Up</SelectItem>
            <SelectItem value="Cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredReservations.length === 0 ? (
        <div className="flex flex-col items-center py-16">
          <Package className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No reservations yet.</p>
        </div>
      ) : (
        
          
            <ReservationsTable
              reservations={filteredReservations}
              onUpdateStatus={(id, status) =>
                setUpdatingReservation({
                  id,
                  status: status as ReservationStatus,
                })
              }
            />
          
        
      )}

      <ConfirmDialog
        open={!!updatingReservation}
        onClose={() => setUpdatingReservation(null)}
        onConfirm={handleStatusChange}
        title="Update Status"
        description={`Mark reservation as "${updatingReservation?.status}"?`}
        isLoading={isUpdating}
      />
    </MainLayout>
  );
}

interface ReservationsTableProps {
  reservations: Reservation[];
  onUpdateStatus?: (id: number, status: string) => void;
}

export function ReservationsTable({
  reservations,
  onUpdateStatus,
}: ReservationsTableProps) {
 
  return (
    <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
      <Table >
        <TableHeader className="bg-muted/40 text-sm">
          <TableRow>
            <TableHead className="w-[220px]">Customer</TableHead>
            <TableHead>Qty</TableHead>
            <TableHead>Total Price</TableHead>
            <TableHead>Pickup Code</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Reserved At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody >
          {reservations.map((r) => {
            const totalPrice = (r.foodPostPrice ?? 0) * r.quantityReserved;

            return (
              <TableRow key={r.id} className="hover:bg-muted/10 transition">
                {/* CUSTOMER */}
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 font-medium">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {r.customerName ?? "Unknown"}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      <a href={`tel:${r.customerPhone}`} className=" hover:underline">{r.customerPhone ?? "—"}</a>
                    </div>
                  </div>
                </TableCell>

                {/* QUANTITY */}
                <TableCell className="font-semibold">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    {r.quantityReserved}
                  </div>
                </TableCell>

                {/* TOTAL PRICE */}
                <TableCell className="font-semibold">
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    {totalPrice.toFixed(2)}
                  </div>
                </TableCell>

                {/* PICKUP CODE */}
                <TableCell>
                  <span className="font-mono px-2 py-1 rounded bg-muted text-xs border">
                    {r.pickupCode}
                  </span>
                </TableCell>

                {/* STATUS BADGE */}
                <TableCell>
                  <Badge
                    className={cn(
                      "px-3 py-1 text-xs border rounded-full",
                      r.status === "Picked-up" &&
                        "bg-green-500/10 text-green-600 border-green-400/20",
                      r.status === "Cancelled" &&
                        "bg-red-500/10 text-red-600 border-red-400/20",
                      r.status === "Reserved" &&
                        "bg-blue-500/10 text-blue-600 border-blue-400/20"
                    )}
                  >
                    {r.status}
                  </Badge>
                </TableCell>

                {/* DATE */}
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {new Date(r.reservedAt).toLocaleString()}
                </TableCell>

                {/* ACTIONS */}
                <TableCell className="text-right space-x-2 whitespace-nowrap">
                  {onUpdateStatus && (
                    <>
                      {r.status !== "Picked-up" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onUpdateStatus(r.id, "Picked-up")}
                        >
                          Mark Picked-up
                        </Button>
                      )}
                      
                    </>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
