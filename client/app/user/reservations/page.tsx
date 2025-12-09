"use client";

import { useState, useEffect } from "react";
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
  Calendar,
  Clock,
  Copy,
  X,
  CheckCircle2,
  XCircle,
  Package,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { reservationsService } from "@/services/reservations";
import { cn } from "@/lib/utils";
import type { Reservation, ReservationStatus } from "@/types";
import { ReservationCard } from "@/components/common/reservation-card";

const statusConfig: Record<
  ReservationStatus,
  { label: string; color: string; icon: typeof CheckCircle2 }
> = {
  Reserved: {
    label: "Reserved",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    icon: Clock,
  },
  "Picked-up": {
    label: "Picked Up",
    color: "bg-primary/10 text-primary border-primary/20",
    icon: CheckCircle2,
  },
  Cancelled: {
    label: "Cancelled",
    color: "bg-destructive/10 text-destructive border-destructive/20",
    icon: XCircle,
  },
};

export default function UserReservationsPage() {
  const { toast } = useToast();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    loadReservations();
  }, [statusFilter]);

  const loadReservations = async () => {
    try {
      const data = await reservationsService.getAll(
        statusFilter !== "all"
          ? { status: statusFilter as ReservationStatus }
          : undefined
      );
      setReservations(data);
    } catch {
      toast({
        title: "Error",
        description: "Failed to load reservations",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: "Pickup code copied!" });
    } catch {
      toast({ title: "Failed to copy code", variant: "destructive" });
    }
  };

  const handleCancel = async () => {
    if (!cancellingId) return;

    setIsCancelling(true);
    try {
      await reservationsService.cancel(cancellingId);
      toast({
        title: "Reservation cancelled",
        description: "The quantity has been released back to availability.",
      });
      loadReservations();
    } catch {
      toast({
        title: "Error",
        description: "Failed to cancel reservation",
        variant: "destructive",
      });
    } finally {
      setIsCancelling(false);
      setCancellingId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <MainLayout title="My Reservations">
        <div className="flex h-[60vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="My Reservations">
      {/* Filter */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {reservations.length} reservation
          {reservations.length !== 1 ? "s" : ""}
        </p>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="Reserved">Reserved</SelectItem>
            <SelectItem value="Picked-up">Picked Up</SelectItem>
            <SelectItem value="Cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reservations List */}
      {reservations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Package className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-lg font-semibold">No reservations yet</h3>
          <p className="text-muted-foreground">
            Start saving food by making your first reservation!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <ReservationCard
              key={reservation.id}
              reservation={reservation}
              onCancel={handleCancel} // your existing cancel function
            />
          ))}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={!!cancellingId}
        onClose={() => setCancellingId(null)}
        onConfirm={handleCancel}
        title="Cancel Reservation"
        description="Are you sure you want to cancel this reservation? The reserved quantity will be released back to availability."
        confirmText="Yes, Cancel"
        variant="destructive"
        isLoading={isCancelling}
      />
    </MainLayout>
  );
}
