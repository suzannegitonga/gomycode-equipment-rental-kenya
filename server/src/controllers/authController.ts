import { type Response } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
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

  const user = await User.create({
    name,
    email,
    password,
    role: role ?? 'renter',
  })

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
