import { type Request } from 'express'
import { type Document, type Model } from 'mongoose'

export type Role = 'renter' | 'owner' | 'admin'

export interface IUser extends Document {
  name: string
  email: string
  password: string
  role: Role
  isEmailVerified: boolean
  profilePic?: string
  phone?: string
  comparePassword(candidatePassword: string): Promise<boolean>
}

export interface IEquipment extends Document {
  title: string
  description: string
  category: string
  specs: Record<string, string>
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor'
  dailyRate: number
  weeklyRate?: number
  securityDeposit: number
  images: string[]
  owner: string
  location: string
  isAvailable: boolean
  averageRating: number
  reviewCount: number
}

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'partial-refund'

export interface IBooking extends Document {
  equipment: string
  renter: string
  owner: string
  startDate: Date
  endDate: Date
  totalDays: number
  dailyRate: number
  deposit: number
  totalCost: number
  status: BookingStatus
  paymentStatus: PaymentStatus
}

export interface IReview extends Document {
  equipment: string
  renter: string
  owner: string
  booking: string
  rating: number
  comment: string
}

export interface IPayment extends Document {
  booking: string
  stripeSessionId: string
  amount: number
  platformFee: number
  ownerPayout: number
  status: PaymentStatus
  refundStatus?: string
}

export interface AuthRequest extends Request {
  user?: {
    id: string
    role: Role
  }
}
