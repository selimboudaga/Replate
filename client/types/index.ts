// User Types
export interface User {
  id: number
  email: string
  name: string | null
  phone: string | null
  city: string | null
  role: "User" | "Provider"
  createdAt: string
}

export interface UpdateUserDto {
  name?: string
  phone?: string
  city?: string
}

// Auth Types
export interface RegisterDto {
  email: string
  fullName: string
  password1: string
  password2: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface CompleteProfileDto {
  phone: string
  city: string
  role: "User" | "Provider"
}

export interface AuthResponse {
  token: string
  user: User
}

// Food Post Types
export interface FoodType {
  id: number
  name: string
}

export interface FoodPost {
  id: number
  title: string
  description: string | null
  foodTypeId: number
  foodType?: FoodType
  foodTypeName?: string; // <--- ADD THIS
  price: number
  imageUrl: string[]
  isAvailable: boolean
  createdAt: string
  expiryTime: string
  pickupLocation: string
  providerId: number
  providerName: string
  providerPhone: string
  quantity: number
  quantityReserved: number
  availableQuantity: number
}

export interface CreateFoodPostDto {
  title: string
  description?: string
  foodTypeId: number
  price: number
  imageUrl: string[]
  pickupLocation: string
  expiryTime: string
  quantity: number
}

export interface UpdateFoodPostDto {
  title?: string
  description?: string
  price?: number
  imageUrl?: string[]
  pickupLocation?: string
  expiryTime?: string
  quantity?: number
}

// Reservation Types
export type ReservationStatus = "Reserved" | "Picked-up" | "Cancelled"

export interface Reservation {
  id: number
  foodPostId: number
  userId: number
  status: ReservationStatus
  description?: string // ⭐ This is the reservation notes

  reservedAt: string
  pickedUpAt?: string
  pickupCode: string
  quantityReserved: number

  foodPostTitle?: string
  foodPostPrice?: number
  foodPostImages: string[]
  foodTypeName?: string // ⭐ NEW

  providerName?: string
  providerPhone?: string

  customerName?: string
  customerPhone?: string
}

export interface CreateReservationDto {
  userId: number
  foodPostId: number
  quantityReserved: number
  description?: string // ⭐ This is where you pass reservation notes
}

export interface UpdateReservationDto {
  status?: ReservationStatus
  description?: string // ⭐ This allows updating reservation notes
}



export interface CreateReservationDto {
  userId: number
  foodPostId: number
  quantityReserved: number
  description?: string
}

export interface UpdateReservationDto {
  status?: ReservationStatus
  description?: string
}

// Saved Post Types
export interface SavedPost {
  id: number
  userId: number
  foodPostId: number
  savedAt: string
  foodPost: FoodPost
}




// Filter Types
export interface FoodPostFilters {
  location?: string
  foodType?: number
  minPrice?: number
  maxPrice?: number
  search?: string
}

export interface ReservationFilters {
  status?: ReservationStatus
  dateRange?: string
}
