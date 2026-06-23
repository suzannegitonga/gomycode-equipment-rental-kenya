import { Schema, model, type Document, type Types } from 'mongoose'

export interface IReview extends Document {
  equipment: Types.ObjectId
  renter: Types.ObjectId
  owner: Types.ObjectId
  booking: Types.ObjectId
  rating: number
  comment: string
  createdAt: Date
  updatedAt: Date
}

const reviewSchema = new Schema<IReview>(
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
    booking: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      default: '',
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  { timestamps: true },
)

reviewSchema.index({ equipment: 1 })
reviewSchema.index({ renter: 1 })
reviewSchema.index({ booking: 1 }, { unique: true })

const Review = model<IReview>('Review', reviewSchema)

export default Review
