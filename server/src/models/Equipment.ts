import { Schema, model, type Document, type Types } from 'mongoose'

export type Condition = 'new' | 'like-new' | 'good' | 'fair' | 'poor'

export interface IEquipment extends Document {
  title: string
  description: string
  category: string
  specs: Record<string, string>
  condition: Condition
  dailyRate: number
  weeklyRate?: number
  securityDeposit: number
  images: string[]
  owner: Types.ObjectId
  location: string
  isAvailable: boolean
  averageRating: number
  reviewCount: number
  createdAt: Date
  updatedAt: Date
}

const equipmentSchema = new Schema<IEquipment>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    specs: {
      type: Schema.Types.Mixed,
      default: {},
    },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'poor'],
      required: [true, 'Condition is required'],
    },
    dailyRate: {
      type: Number,
      required: [true, 'Daily rate is required'],
      min: [0, 'Daily rate cannot be negative'],
    },
    weeklyRate: {
      type: Number,
      min: [0, 'Weekly rate cannot be negative'],
    },
    securityDeposit: {
      type: Number,
      required: [true, 'Security deposit is required'],
      min: [0, 'Deposit cannot be negative'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: function (v: string[]) {
          return v.length <= 10
        },
        message: 'Cannot upload more than 10 images',
      },
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

equipmentSchema.index({ title: 'text', description: 'text' })
equipmentSchema.index({ category: 1 })
equipmentSchema.index({ location: 1 })
equipmentSchema.index({ dailyRate: 1 })
equipmentSchema.index({ owner: 1 })

const Equipment = model<IEquipment>('Equipment', equipmentSchema)

export default Equipment
