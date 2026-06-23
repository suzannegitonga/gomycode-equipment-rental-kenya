export type Role = 'renter' | 'owner' | 'admin'

export interface IUser {
  _id: string
  name: string
  email: string
  role: Role
  isEmailVerified: boolean
  profilePic?: string
  phone?: string
  createdAt: string
  updatedAt: string
}

export interface IEquipment {
  _id: string
  title: string
  description: string
  category: string
  specs: Record<string, string>
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor'
  dailyRate: number
  weeklyRate?: number
  securityDeposit: number
  images: string[]
  owner: IUser
  location: string
  isAvailable: boolean
  averageRating: number
  reviewCount: number
  createdAt: string
  updatedAt: string
}

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'partial-refund'

export interface IBooking {
  _id: string
  equipment: IEquipment
  renter: IUser
  owner: IUser
  startDate: string
  endDate: string
  totalDays: number
  dailyRate: number
  deposit: number
  totalCost: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  createdAt: string
  updatedAt: string
}

export interface IReview {
  _id: string
  equipment: IEquipment
  renter: IUser
  owner: IUser
  rating: number
  comment: string
  createdAt: string
}

export interface IPayment {
  _id: string
  booking: IBooking
  stripeSessionId: string
  amount: number
  platformFee: number
  ownerPayout: number
  status: PaymentStatus
  refundStatus: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  statusCode: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}
