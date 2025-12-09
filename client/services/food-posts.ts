import api from "@/lib/api"
import type { FoodPost, CreateFoodPostDto, UpdateFoodPostDto, FoodPostFilters, FoodType } from "@/types"

export const foodPostsService = {
  async getAll(filters?: FoodPostFilters): Promise<FoodPost[]> {
    const params = new URLSearchParams()
    if (filters?.location) params.append("location", filters.location)
    if (filters?.foodType) params.append("foodType", filters.foodType.toString())
    if (filters?.minPrice) params.append("minPrice", filters.minPrice.toString())
    if (filters?.maxPrice) params.append("maxPrice", filters.maxPrice.toString())
    if (filters?.search) params.append("search", filters.search)

    const response = await api.get<FoodPost[]>(`/api/foodposts?${params.toString()}`)
    return response.data
  },

  async getByProviderId(providerId: number): Promise<FoodPost[]> {
    const response = await api.get<FoodPost[]>("/api/foodposts")
    return response.data.filter((post) => post.providerId === providerId)
  },

  async getById(id: number): Promise<FoodPost> {
    const response = await api.get<FoodPost>(`/api/foodposts/${id}`)
    return response.data
  },

  async create(data: CreateFoodPostDto, providerId: number): Promise<FoodPost> {
    const response = await api.post<FoodPost>(`/api/foodposts?providerId=${providerId}`, data)
    return response.data
  },

  async update(id: number, data: UpdateFoodPostDto): Promise<FoodPost> {
    const response = await api.put<FoodPost>(`/api/foodposts/${id}`, data)
    return response.data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/api/foodposts/${id}`)
  },

  async getFoodTypes(): Promise<FoodType[]> {
    const response = await api.get<FoodType[]>("/api/foodtypes")
    return response.data
  },
}
