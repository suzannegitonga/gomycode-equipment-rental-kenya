import { z } from 'zod/v4'

export const loginSchema = z.object({
  email: z.string({ message: 'Email is required' }).email('Invalid email address'),
  password: z.string({ message: 'Password is required' }).min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  name: z.string({ message: 'Name is required' }).min(2, 'Name must be at least 2 characters'),
  email: z.string({ message: 'Email is required' }).email('Invalid email address'),
  password: z.string({ message: 'Password is required' }).min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string({ message: 'Please confirm your password' }),
  role: z.enum(['renter', 'owner'], { message: 'Please select a role' }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const profileSchema = z.object({
  name: z.string({ message: 'Name is required' }).min(2, 'Name must be at least 2 characters'),
  email: z.string({ message: 'Email is required' }).email('Invalid email address'),
  phone: z.string().optional(),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string({ message: 'Current password is required' }),
  newPassword: z.string({ message: 'New password is required' }).min(6, 'Password must be at least 6 characters'),
  confirmNewPassword: z.string({ message: 'Please confirm new password' }),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'Passwords do not match',
  path: ['confirmNewPassword'],
})

const specsSchema = z.record(z.string(), z.string()).optional()

export const listingSchema = z.object({
  title: z.string({ message: 'Title is required' }).min(5, 'Title must be at least 5 characters').max(100),
  description: z.string({ message: 'Description is required' }).min(20, 'Description must be at least 20 characters'),
  category: z.string({ message: 'Category is required' }),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor'], { message: 'Please select a condition' }),
  dailyRate: z.coerce.number({ message: 'Daily rate is required' }).positive('Must be a positive number'),
  weeklyRate: z.coerce.number().positive('Must be a positive number').optional(),
  securityDeposit: z.coerce.number({ message: 'Security deposit is required' }).min(0, 'Cannot be negative'),
  location: z.string({ message: 'Location is required' }).min(3, 'Location must be at least 3 characters'),
  specs: specsSchema,
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type ProfileFormData = z.infer<typeof profileSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
export type ListingFormData = z.infer<typeof listingSchema>
