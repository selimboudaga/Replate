"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  Copy,
  X,
  CheckCircle2,
  XCircle,
  Package,
  Phone,
} from "lucide-react";
import jsPDF from "jspdf";
import QRCode from "react-qr-code";

import { cn } from "@/lib/utils";
import type { Reservation, ReservationStatus } from "@/types";
import { useToast } from "@/hooks/use-toast";

const statusConfig: Record<
  ReservationStatus,
  { label: string; color: string; icon: typeof CheckCircle2 }
> = {
  Reserved: {
    label: "Reserved",
    color: "bg-blue-200/75 text-blue-600 border-blue-500/20",
    icon: Clock,
  },
  "Picked-up": {
    label: "Picked Up",
    color: "bg-green-200/75 text-primary border-primary/20",
    icon: CheckCircle2,
  },
  Cancelled: {
    label: "Cancelled",
    color: "bg-red-200/70 text-destructive border-destructive/20",
    icon: XCircle,
  },
};

interface ReservationCardProps {
  reservation: Reservation;
  onCancel?: (id: number) => void;
}

export function ReservationCard({
  reservation,
  onCancel,
}: ReservationCardProps) {
  const { toast } = useToast();

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(reservation.pickupCode);
      toast({ title: "Pickup code copied!" });
    } catch {
      toast({ title: "Failed to copy code", variant: "destructive" });
    }
  };

  console.log("Rendering ReservationCard with reservation:", reservation);
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Pickup Code", 20, 20);
    doc.setFontSize(22);
    doc.text(reservation.pickupCode, 20, 30);
    const canvas = document.getElementById(
      `qr-${reservation.id}`
    ) as HTMLCanvasElement;
    if (canvas) {
      const imgData = canvas.toDataURL("image/png");
      doc.addImage(imgData, "PNG", 20, 40, 80, 80);
    }
    doc.save(`pickup-${reservation.pickupCode}.pdf`);
  };

  const status = statusConfig[reservation.status];
  const StatusIcon = status.icon;

  const totalPrice = reservation.quantityReserved * reservation.foodPostPrice;

  return (
    <Card className=" pb-0 overflow-hidden group hover:shadow-xl  transition-all duration-300 border-border/50">
      <div className="md:flex md:flex-row">
        {/* Left: Image */}
        <div className="relative md:w-56 h-56 md:h-auto flex-shrink-0 overflow-hidden">
          <img
            src={reservation.foodPostImages?.[0] || "/placeholder.svg"}
            alt={reservation.foodPostTitle ?? "Food image"}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3">
            <Badge className={cn("shadow-md", status.color)}>
              <StatusIcon className="mr-1.5 h-3.5 w-3.5" /> {status.label}
            </Badge>
          </div>
        </div>

        {/* Right: Content */}
        <div className="flex-1 flex">
          {/* Header Section */}
          <CardContent className="p-5 md:p-6 flex-1 flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-bold text-2xl mb-1.5">
                  {reservation.foodPostTitle}
                </h3>
                <div className="space-y-1">
                  <p className="text-lg font-medium text-foreground/80">
                    {reservation.providerName}
                  </p>
                  <p className="flex mt-1 items-center gap-1.5 text-base text-muted-foreground">
                    <Phone className="size-5 text-primary" />{" "}
                    <a href={`tel:${reservation.providerPhone}`}>
                      <span className="hover:underline">
                        {reservation.providerPhone}
                      </span>
                    </a>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Total
                </p>
                <p className="text-2xl font-bold text-primary">
                  {totalPrice.toFixed(2)} TND
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-base">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Package className="size-5 text-primary" />
                <span className="font-medium">Qty:</span>{" "}
                {reservation.quantityReserved}
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="size-5 text-primary" />
                {new Date(reservation.reservedAt).toLocaleDateString()}
              </div>
            </div>

            {reservation.description && (
              <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground mb-1">
                  Notes
                </p>
                <p className="text-sm">{reservation.description}</p>
              </div>
            )}

            {/* Spacer to push button to bottom */}
            <div className="flex-1" />

            {/* Action Buttons */}
            <div className="flex items-center  justify-end gap-3 mt-6">
              {reservation.status === "Reserved" && onCancel && (
                <Button
                  size="lg"
                  onClick={() => onCancel(reservation.id)}
                  className=" bg-destructive/15 hover:text-white hover:bg-destructive border border-destructive text-destructive w-[180px] "
                >
                  <X className="size-5" />
                  Cancel Reservation
                </Button>
              )}
            </div>
          </CardContent>

          {/* Pickup Section */}
          <CardContent className="py-5 px-6 border-l">
            <div className="flex flex-col items-center justify-center gap-4 h-full">
              {/* QR Code Section */}
              <div className="flex flex-col items-center gap-3">
                <div className="text-center">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Pickup Code
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="text-xl font-bold font-mono tracking-widest text-foreground">
                      {reservation.pickupCode}
                    </code>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={handleCopyCode}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border-2">
                  <QRCode
                    value={reservation.pickupCode}
                    size={96}
                    id={`qr-${reservation.id}`}
                  />
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDownloadPDF}
                  className="w-full"
                >
                  Download PDF
                </Button>
              </div>
            </div>
          </CardContent>
        </div>
      </div>
    </Card>
  );
}