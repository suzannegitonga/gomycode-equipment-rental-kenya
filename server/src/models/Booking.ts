import { Schema, model, type Document, type Types } from 'mongoose'

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'partial-refund'

export interface IBooking extends Document {
  equipment: Types.ObjectId
  renter: Types.ObjectId
  owner: Types.ObjectId
  startDate: Date
  endDate: Date
  totalDays: number
  dailyRate: number
  deposit: number
  totalCost: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  createdAt: Date
  updatedAt: Date
}

const bookingSchema = new Schema<IBooking>(
  {
    equipment: {
      type: Schema.Types.ObjectId,
      ref: 'Equipment',
      required: [true, 'Equipment is required'],
    },
    renter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Renter is required'],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    totalDays: {
      type: Number,
      required: true,
      min: [1, 'Must book at least 1 day'],
    },
    dailyRate: {
      type: Number,
      required: true,
      min: [0, 'Rate cannot be negative'],
    },
    deposit: {
      type: Number,
      required: true,
      min: [0, 'Deposit cannot be negative'],
    },
    totalCost: {
      type: Number,
      required: true,
      min: [0, 'Total cost cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'partial-refund'],
      default: 'pending',
    },
  },
  { timestamps: true },
)

bookingSchema.index({ equipment: 1, startDate: 1, endDate: 1 })
bookingSchema.index({ renter: 1 })
bookingSchema.index({ owner: 1 })

const Booking = model<IBooking>('Booking', bookingSchema)

export default Booking
