import { type Response } from 'express'
import Booking from '../models/Booking.js'
import Equipment from '../models/Equipment.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import type { AuthRequest } from '../types/index.js'

export const createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { equipmentId, startDate, endDate } = req.body

  if (!equipmentId || !startDate || !endDate) {
    throw new ApiError(400, 'Please provide equipmentId, startDate, and endDate')
  }

  const equipment = await Equipment.findById(equipmentId)
  if (!equipment) {
    throw new ApiError(404, 'Equipment not found')
  }

  if (!equipment.isAvailable) {
    throw new ApiError(400, 'Equipment is not available for rent')
  }

  if (equipment.owner.toString() === req.user!.id) {
    throw new ApiError(400, 'You cannot book your own equipment')
  }

  const start = new Date(startDate)
  const end = new Date(endDate)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new ApiError(400, 'Invalid date format')
  }

  if (end <= start) {
    throw new ApiError(400, 'End date must be after start date')
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (start < today) {
    throw new ApiError(400, 'Start date cannot be in the past')
  }

  const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))

  const hasWeekly = equipment.weeklyRate && totalDays >= 7
  const weeklyTotal = hasWeekly
    ? Math.floor(totalDays / 7) * equipment.weeklyRate! + (totalDays % 7) * equipment.dailyRate
    : equipment.dailyRate * totalDays
  const platformFee = Math.round(weeklyTotal * 0.1 * 100) / 100
  const totalCost = Math.round((weeklyTotal + platformFee + equipment.securityDeposit) * 100) / 100

  const overlapping = await Booking.findOne({
    equipment: equipmentId,
    status: { $in: ['pending', 'confirmed', 'active'] },
    startDate: { $lt: end },
    endDate: { $gt: start },
  })

  if (overlapping) {
    throw new ApiError(400, 'Equipment is already booked for these dates')
  }

  const booking = await Booking.create({
    equipment: equipmentId,
    renter: req.user!.id,
    owner: equipment.owner,
    startDate: start,
    endDate: end,
    totalDays,
    dailyRate: equipment.dailyRate,
    deposit: equipment.securityDeposit,
    totalCost,
    status: 'pending',
    paymentStatus: 'pending',
  })

  const populated = await booking.populate([
    { path: 'equipment', populate: { path: 'owner', select: 'name email profilePic phone' } },
    { path: 'renter', select: 'name email profilePic phone' },
    { path: 'owner', select: 'name email profilePic phone' },
  ])

  res.status(201).json({
    success: true,
    data: populated,
    statusCode: 201,
  })
})

export const approveBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id)
  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.owner.toString() !== req.user!.id) {
    throw new ApiError(403, 'Only the equipment owner can approve bookings')
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'Booking can only be approved when status is pending')
  }

  booking.status = 'confirmed'
  await booking.save()

  const populated = await booking.populate([
    { path: 'equipment', populate: { path: 'owner', select: 'name email profilePic phone' } },
    { path: 'renter', select: 'name email profilePic phone' },
    { path: 'owner', select: 'name email profilePic phone' },
  ])

  res.json({
    success: true,
    data: populated,
    statusCode: 200,
  })
})

export const rejectBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id)
  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.owner.toString() !== req.user!.id) {
    throw new ApiError(403, 'Only the equipment owner can reject bookings')
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'Booking can only be rejected when status is pending')
  }

  booking.status = 'cancelled'
  await booking.save()

  const populated = await booking.populate([
    { path: 'equipment', populate: { path: 'owner', select: 'name email profilePic phone' } },
    { path: 'renter', select: 'name email profilePic phone' },
    { path: 'owner', select: 'name email profilePic phone' },
  ])

  res.json({
    success: true,
    data: populated,
    statusCode: 200,
  })
})

export const completeBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id)
  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.owner.toString() !== req.user!.id) {
    throw new ApiError(403, 'Only the equipment owner can complete bookings')
  }

  if (booking.status !== 'confirmed' && booking.status !== 'active') {
    throw new ApiError(400, 'Booking can only be completed when status is confirmed or active')
  }

  booking.status = 'completed'
  await booking.save()

  const populated = await booking.populate([
    { path: 'equipment', populate: { path: 'owner', select: 'name email profilePic phone' } },
    { path: 'renter', select: 'name email profilePic phone' },
    { path: 'owner', select: 'name email profilePic phone' },
  ])

  res.json({
    success: true,
    data: populated,
    statusCode: 200,
  })
})

export const getMyBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const bookings = await Booking.find({ renter: req.user!.id })
    .populate([
      { path: 'equipment', populate: { path: 'owner', select: 'name email profilePic phone' } },
      { path: 'renter', select: 'name email profilePic phone' },
      { path: 'owner', select: 'name email profilePic phone' },
    ])
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    data: bookings,
    statusCode: 200,
  })
})

export const getMyRentals = asyncHandler(async (req: AuthRequest, res: Response) => {
  const bookings = await Booking.find({ owner: req.user!.id })
    .populate([
      { path: 'equipment', populate: { path: 'owner', select: 'name email profilePic phone' } },
      { path: 'renter', select: 'name email profilePic phone' },
      { path: 'owner', select: 'name email profilePic phone' },
    ])
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    data: bookings,
    statusCode: 200,
  })
})
