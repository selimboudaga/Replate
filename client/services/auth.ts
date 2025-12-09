import api from "@/lib/api"
import type { LoginDto, RegisterDto, AuthResponse, CompleteProfileDto, User, UpdateUserDto } from "@/types"

export const authService = {
  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/Auth/register", data)
    return response.data
  },

  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/Auth/login", data)
    return response.data
  },

  async getMe(): Promise<User> {
    const response = await api.get<User>("/api/Auth/me")
    return response.data
  },

  async updateMe(data: UpdateUserDto): Promise<User> {
    const response = await api.put<User>("/api/Auth/me", data)
    return response.data
  },

  async completeProfile(data: CompleteProfileDto): Promise<User> {
    const response = await api.post<User>("/api/Auth/complete-profile", data)
    return response.data
  },
}
