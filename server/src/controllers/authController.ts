import { type Response } from 'express'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import cloudinary from '../config/cloudinary.js'
import { sendVerificationEmail } from '../services/email.js'
import type { AuthRequest } from '../types/index.js'

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, email, password, role } = req.body

  if (!name || !email || !password) {
    throw new ApiError(400, 'Please provide name, email, and password')
  }

  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters')
  }

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    throw new ApiError(400, 'A user with this email already exists')
  }

  const verificationToken = crypto.randomBytes(32).toString('hex')

  const user = await User.create({
    name,
    email,
    password,
    role: role ?? 'renter',
    verificationToken,
  })

  sendVerificationEmail(email, name, verificationToken).catch(() => {})

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRE ?? '7d' } as jwt.SignOptions,
  )

  res.status(201).json({
    success: true,
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        profilePic: user.profilePic,
        phone: user.phone,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    },
    statusCode: 201,
  })
})

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body

  if (!email || !password) {
    throw new ApiError(400, 'Please provide email and password')
  }

  const user = await User.findOne({ email }).select('+password')
  if (!user) {
    throw new ApiError(401, 'Invalid email or password')
  }

  const isMatch = await user.comparePassword(password)
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password')
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRE ?? '7d' } as jwt.SignOptions,
  )

  res.status(200).json({
    success: true,
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        profilePic: user.profilePic,
        phone: user.phone,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    },
    statusCode: 200,
  })
})

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id)
  if (!user) {
    throw new ApiError(404, 'User not found')
  }

  res.status(200).json({
    success: true,
    data: user,
    statusCode: 200,
  })
})

export const verifyEmail = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { token } = req.body

  if (!token) {
    throw new ApiError(400, 'Verification token is required')
  }

  const user = await User.findOne({ verificationToken: token })
  if (!user) {
    throw new ApiError(400, 'Invalid or expired verification token')
  }

  user.isEmailVerified = true
  user.verificationToken = undefined
  await user.save()

  res.json({
    success: true,
    data: { message: 'Email verified successfully' },
    statusCode: 200,
  })
})

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const allowedFields = ['name', 'phone']
  const updates: Record<string, string> = {}

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid fields to update')
  }

  const user = await User.findByIdAndUpdate(req.user!.id, updates, {
    new: true,
    runValidators: true,
  })

  if (!user) {
    throw new ApiError(404, 'User not found')
  }

  res.json({
    success: true,
    data: user,
    statusCode: 200,
  })
})

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Please provide current and new password')
  }

  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters')
  }

  const user = await User.findById(req.user!.id).select('+password')
  if (!user) {
    throw new ApiError(404, 'User not found')
  }

  const isMatch = await user.comparePassword(currentPassword)
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect')
  }

  user.password = newPassword
  await user.save()

  res.json({
    success: true,
    data: { message: 'Password changed successfully' },
    statusCode: 200,
  })
})

export const uploadProfilePicture = asyncHandler(async (req: AuthRequest, res: Response) => {
  const file = req.file

  if (!file) {
    throw new ApiError(400, 'No file uploaded')
  }

  const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'profiles',
        resource_type: 'image',
        transformation: [{ width: 400, height: 400, crop: 'fill', quality: 'auto' }],
      },
      (error, result) => {
        if (error) reject(new ApiError(500, 'Image upload failed'))
        else resolve(result!)
      },
    )
    stream.end(file.buffer)
  })

  const user = await User.findByIdAndUpdate(
    req.user!.id,
    { profilePic: result.secure_url },
    { new: true },
  )

  if (!user) {
    throw new ApiError(404, 'User not found')
  }

  res.json({
    success: true,
    data: { url: result.secure_url },
    statusCode: 200,
  })
})
