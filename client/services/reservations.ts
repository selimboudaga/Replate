import api from "@/lib/api"
import type { Reservation, CreateReservationDto, UpdateReservationDto, ReservationFilters } from "@/types"

export const reservationsService = {
  async create(data: CreateReservationDto): Promise<Reservation> {
    console.log("Creating reservation with data:", data)
    const response = await api.post<Reservation>("/api/reservations", data)
    return response.data
  },

  async getAll(filters?: ReservationFilters): Promise<Reservation[]> {
  const params = new URLSearchParams()
  if (filters?.status) params.append("status", filters.status)
  if (filters?.dateRange) params.append("dateRange", filters.dateRange)

  const response = await api.get<Reservation[]>(`/api/reservations?${params.toString()}`)
  return response.data
},

  async getById(id: number): Promise<Reservation> {
    const response = await api.get<Reservation>(`/api/reservations/${id}`)
    return response.data
  },

  async update(id: number, data: UpdateReservationDto): Promise<Reservation> {
    const response = await api.put<Reservation>(`/api/reservations/${id}`, data)
    return response.data
  },

  async cancel(id: number): Promise<void> {
    await api.delete(`/api/reservations/${id}`)
  },

  async getByFoodPost(foodPostId: number): Promise<Reservation[]> {
    const response = await api.get<Reservation[]>(`/api/foodposts/${foodPostId}/reservations`)
    return response.data
  },
}
