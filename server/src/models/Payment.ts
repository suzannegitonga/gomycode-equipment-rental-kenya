import { Schema, model, type Document, type Types } from 'mongoose'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partial-refund'

export interface IPayment extends Document {
  booking: Types.ObjectId
  stripeSessionId?: string
  stripePaymentIntentId?: string
  amount: number
  platformFee: number
  ownerPayout: number
  status: PaymentStatus
  refundStatus?: string
  paymentMethod?: 'stripe' | 'mpesa'
  mpesaCheckoutRequestID?: string
  mpesaMerchantRequestID?: string
  mpesaReceiptNumber?: string
  mpesaTransactionDate?: string
  mpesaPhoneNumber?: string
  mpesaResultDesc?: string
  createdAt: Date
  updatedAt: Date
}

const paymentSchema = new Schema<IPayment>(
  {
    booking: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking is required'],
    },
    stripeSessionId: {
      type: String,
    },
    stripePaymentIntentId: {
      type: String,
      default: '',
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    platformFee: {
      type: Number,
      required: [true, 'Platform fee is required'],
      min: [0, 'Platform fee cannot be negative'],
    },
    ownerPayout: {
      type: Number,
      required: [true, 'Owner payout is required'],
      min: [0, 'Owner payout cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'partial-refund'],
      default: 'pending',
    },
    refundStatus: {
      type: String,
      default: '',
    },
    paymentMethod: {
      type: String,
      enum: ['stripe', 'mpesa'],
    },
    mpesaCheckoutRequestID: {
      type: String,
    },
    mpesaMerchantRequestID: {
      type: String,
    },
    mpesaReceiptNumber: {
      type: String,
    },
    mpesaTransactionDate: {
      type: String,
    },
    mpesaPhoneNumber: {
      type: String,
    },
    mpesaResultDesc: {
      type: String,
    },
  },
  { timestamps: true },
)

paymentSchema.index({ booking: 1 })
paymentSchema.index({ stripeSessionId: 1 })
paymentSchema.index({ mpesaCheckoutRequestID: 1 })

const Payment = model<IPayment>('Payment', paymentSchema)

export default Payment
