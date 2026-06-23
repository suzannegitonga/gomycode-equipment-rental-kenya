import { Schema, model, type Document } from 'mongoose'
import bcrypt from 'bcryptjs'

export type Role = 'renter' | 'owner' | 'admin'

export interface IUser extends Document {
  name: string
  email: string
  password: string
  role: Role
  isEmailVerified: boolean
  profilePic?: string
  phone?: string
  verificationToken?: string
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['renter', 'owner', 'admin'],
      default: 'renter',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    profilePic: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    verificationToken: {
      type: String,
    },
  },
  { timestamps: true },
)

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return

  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
})

userSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

const User = model<IUser>('User', userSchema)

export default User
