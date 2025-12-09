"use client"

import { useState, useEffect } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { StatsCard } from "@/components/common/stats-card"
import { LoadingSpinner } from "@/components/common/loading-spinner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, Users, CheckCircle2, UtensilsCrossed, TrendingUp, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { foodPostsService } from "@/services/food-posts"
import { reservationsService } from "@/services/reservations"
import type { FoodPost, Reservation } from "@/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function ProviderDashboardPage() {
  const { toast } = useToast()
  const [posts, setPosts] = useState<FoodPost[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [postsData] = await Promise.all([foodPostsService.getAll()])
        setPosts(postsData)

        // Load reservations for all posts
        const allReservations: Reservation[] = []
        for (const post of postsData.slice(0, 10)) {
          try {
            const postReservations = await reservationsService.getByFoodPost(post.id)
            allReservations.push(...postReservations)
          } catch {
            // Skip if no access
          }
        }
        setReservations(allReservations)
      } catch {
        toast({
          title: "Error",
          description: "Failed to load dashboard data",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [toast])

  // Calculate stats
  const totalPosts = posts.length
  const activeReservations = reservations.filter((r) => r.status === "Reserved").length
  const pickedUpReservations = reservations.filter((r) => r.status === "Picked-up").length
  const uniqueCustomers = new Set(reservations.map((r) => r.userId)).size

  // Chart data - top reserved posts
  const chartData = posts
    .filter((p) => p.quantityReserved > 0)
    .sort((a, b) => b.quantityReserved - a.quantityReserved)
    .slice(0, 5)
    .map((p) => ({
      name: p.title.slice(0, 15) + (p.title.length > 15 ? "..." : ""),
      reserved: p.quantityReserved,
    }))

  // Recent reservations
  const recentReservations = reservations
    .sort((a, b) => new Date(b.reservedAt).getTime() - new Date(a.reservedAt).getTime())
    .slice(0, 5)

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <MainLayout title="Dashboard">
        <div className="flex h-[60vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout title="Dashboard">
      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Posts" value={totalPosts} icon={UtensilsCrossed} description="Active food listings" />
        <StatsCard title="Active Reservations" value={activeReservations} icon={Package} description="Pending pickup" />
        <StatsCard title="Picked Up" value={pickedUpReservations} icon={CheckCircle2} description="Completed orders" />
        <StatsCard title="Customers" value={uniqueCustomers} icon={Users} description="Unique customers" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Reserved Posts Chart */}
        {/* Top Reserved Posts Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Most Reserved Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 13, fill: "hsl(var(--foreground))" }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px"
                    }}
                  />
                  <Bar dataKey="reserved" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No reservations yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              Recent Reservations
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentReservations.length > 0 ? (
              <div className="space-y-4">
                {recentReservations.map((reservation) => (
                  <div
                    key={reservation.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-medium text-foreground">{reservation.foodPostTitle}</p>
                      <p className="text-sm text-muted-foreground">
                        {reservation.customerName} • Qty: {reservation.quantityReserved}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className={
                          reservation.status === "Reserved"
                            ? "border-blue-500/20 bg-blue-500/10 text-blue-600"
                            : reservation.status === "Picked-up"
                              ? "border-primary/20 bg-primary/10 text-primary"
                              : "border-destructive/20 bg-destructive/10 text-destructive"
                        }
                      >
                        {reservation.status}
                      </Badge>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDate(reservation.reservedAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[250px] items-center justify-center text-muted-foreground">No recent activity</div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
