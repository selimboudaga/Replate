import api from "@/lib/api"
import type { SavedPost } from "@/types"

export const savedPostsService = {
  async save(foodPostId: number, userId:number): Promise<SavedPost> {
    const response = await api.post<SavedPost>(`/api/savedposts`,{ foodPostId, userId })
    return response.data
  },

  async unsave(foodPostId: number, userId: number): Promise<void> {
    await api.delete(`/api/savedposts/user/${userId}/post/${foodPostId}`)
  },

  async getAll(): Promise<SavedPost[]> {
    const response = await api.get<SavedPost[]>("/api/savedposts")
    return response.data
  },
}
