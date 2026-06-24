import { type Response } from 'express'
import Review from '../models/Review.js'
import Booking from '../models/Booking.js'
import Equipment from '../models/Equipment.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import type { AuthRequest } from '../types/index.js'

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId, rating, comment } = req.body

  if (!bookingId || !rating) {
    throw new ApiError(400, 'Booking ID and rating are required')
  }

  if (rating < 1 || rating > 5) {
    throw new ApiError(400, 'Rating must be between 1 and 5')
  }

  if (comment && comment.length > 500) {
    throw new ApiError(400, 'Comment cannot exceed 500 characters')
  }

  const booking = await Booking.findById(bookingId)
  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.renter.toString() !== req.user!.id) {
    throw new ApiError(403, 'Only the renter can review this booking')
  }

  if (booking.status !== 'completed') {
    throw new ApiError(400, 'Can only review completed bookings')
  }

  const existingReview = await Review.findOne({ booking: bookingId })
  if (existingReview) {
    throw new ApiError(400, 'A review for this booking already exists')
  }

  const review = await Review.create({
    equipment: booking.equipment,
    renter: req.user!.id,
    owner: booking.owner,
    booking: bookingId,
    rating,
    comment: comment ?? '',
  })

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
  }

  res.status(201).json({
    success: true,
    data: populated,
    statusCode: 201,
  })
})

export const getEquipmentReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  const reviews = await Review.find({ equipment: id })
    .populate('renter', 'name profilePic')
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    data: reviews,
    statusCode: 200,
  })
})
