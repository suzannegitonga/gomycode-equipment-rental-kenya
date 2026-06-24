import { type Response } from 'express'
import Review from '../models/Review.js'
import Booking from '../models/Booking.js'
import Equipment from '../models/Equipment.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import type { AuthRequest } from '../types/index.js'

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId, rating, comment } = req.body

  console.log('=== CREATE REVIEW ===')
  console.log('Request body:', { bookingId, rating, comment })
  console.log('User:', req.user?.id)

  if (!bookingId || !rating || !comment) {
    throw new ApiError(400, 'Booking ID, rating, and comment are required')
  }

  if (rating < 1 || rating > 5) {
    throw new ApiError(400, 'Rating must be between 1 and 5')
  }

  if (comment.length < 10) {
    throw new ApiError(400, 'Comment must be at least 10 characters')
  }

  if (comment.length > 500) {
    throw new ApiError(400, 'Comment cannot exceed 500 characters')
  }

  const booking = await Booking.findById(bookingId)
  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  console.log('Booking found:', { id: booking._id, status: booking.status, equipment: booking.equipment })

  if (booking.renter.toString() !== req.user!.id) {
    throw new ApiError(403, 'Only the renter can review this booking')
  }

  if (booking.status !== 'completed') {
    throw new ApiError(400, 'Can only review completed bookings')
  }

  const existingBookingReview = await Review.findOne({ booking: bookingId })
  if (existingBookingReview) {
    throw new ApiError(400, 'A review for this booking already exists')
  }

  const existingEquipmentReview = await Review.findOne({
    renter: req.user!.id,
    equipment: booking.equipment,
  })
  if (existingEquipmentReview) {
    throw new ApiError(400, 'You have already reviewed this equipment')
  }

  const review = await Review.create({
    equipment: booking.equipment,
    renter: req.user!.id,
    owner: booking.owner,
    booking: bookingId,
    rating,
    comment,
  })

  console.log('Review created:', review._id)

  const populated = await review.populate([
    { path: 'renter', select: 'name profilePic' },
  ])

  const stats = await Review.aggregate([
    { $match: { equipment: booking.equipment } },
    { $group: { _id: null, averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
  ])

  if (stats.length > 0) {
    await Equipment.findByIdAndUpdate(booking.equipment, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    })
    console.log('Equipment stats updated:', {
      id: booking.equipment,
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    })
  }

  res.status(201).json({
    success: true,
    data: populated,
    statusCode: 201,
  })
})

export const getEquipmentReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  console.log('=== GET EQUIPMENT REVIEWS ===')
  console.log('Equipment ID:', id)

  const reviews = await Review.find({ equipment: id })
    .populate('renter', 'name profilePic')
    .sort({ createdAt: -1 })

  console.log('Reviews found:', reviews.length)

  res.json({
    success: true,
    data: reviews,
    statusCode: 200,
  })
})

export const getMyReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  console.log('=== GET MY REVIEWS ===')
  console.log('User:', req.user?.id)

  const reviews = await Review.find({ renter: req.user!.id })
    .populate('renter', 'name profilePic')
    .populate('equipment', 'title images')
    .sort({ createdAt: -1 })

  console.log('My reviews found:', reviews.length)

  res.json({
    success: true,
    data: reviews,
    statusCode: 200,
  })
})
