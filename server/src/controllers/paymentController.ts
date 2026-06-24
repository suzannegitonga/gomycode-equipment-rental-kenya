import { type Response } from 'express'
import Stripe from 'stripe'
import Payment from '../models/Payment.js'
import Booking from '../models/Booking.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import { initiateSTKPush, handleCallback as parseMpesaCallback } from '../services/mpesaService.js'
import type { AuthRequest } from '../types/index.js'

let stripe: Stripe | null = null
function getStripe(): Stripe {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key) {
      throw new ApiError(500, 'Stripe is not configured')
    }
    stripe = new Stripe(key)
  }
  return stripe
}

export const createCheckoutSession = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId } = req.body

  if (!bookingId) {
    throw new ApiError(400, 'Booking ID is required')
  }

  const booking = await Booking.findById(bookingId)
    .populate('equipment', 'title images')
    .populate('renter', 'name email')
    .populate('owner', 'name email')

  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.renter._id.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to pay for this booking')
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'Booking is not in pending status')
  }

  const existingPayment = await Payment.findOne({ booking: bookingId, status: 'pending' })
  if (existingPayment?.stripeSessionId) {
    const session = await getStripe().checkout.sessions.retrieve(existingPayment.stripeSessionId)
    if (session.url) {
      res.json({
        success: true,
        data: { sessionUrl: session.url, sessionId: session.id },
        statusCode: 200,
      })
      return
    }
  }

  const amountInCents = Math.round(booking.totalCost * 100)
  const platformFee = Math.round(booking.totalCost * 0.1 * 100)
  const ownerPayout = amountInCents - platformFee

  const session = await getStripe().checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    success_url: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/booking/failed`,
    customer_email: (booking.renter as unknown as { email: string }).email,
    metadata: {
      bookingId: booking._id.toString(),
    },
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: (booking.equipment as unknown as { title: string }).title,
            images: [(booking.equipment as unknown as { images: string[] }).images[0] ?? ''],
          },
          unit_amount: amountInCents,
        },
        quantity: 1,
      },
    ],
  })

  if (!session.url) {
    throw new ApiError(500, 'Failed to create checkout session')
  }

  await Payment.create({
    booking: bookingId,
    stripeSessionId: session.id,
    amount: booking.totalCost,
    platformFee: platformFee / 100,
    ownerPayout: ownerPayout / 100,
    status: 'pending',
  })

  res.json({
    success: true,
    data: { sessionUrl: session.url, sessionId: session.id },
    statusCode: 200,
  })
})

export const getPaymentHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const payments = await Payment.find()
    .populate({
      path: 'booking',
      populate: [
        { path: 'equipment', select: 'title images dailyRate' },
        { path: 'renter', select: 'name email' },
        { path: 'owner', select: 'name email' },
      ],
    })
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    data: payments,
    statusCode: 200,
  })
})

export const processRefund = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { paymentId } = req.body

  if (!paymentId) {
    throw new ApiError(400, 'Payment ID is required')
  }

  const payment = await Payment.findById(paymentId)
  if (!payment) {
    throw new ApiError(404, 'Payment not found')
  }

  if (payment.status !== 'paid') {
    throw new ApiError(400, 'Payment can only be refunded when status is paid')
  }

  if (!payment.stripePaymentIntentId) {
    throw new ApiError(400, 'No payment intent to refund')
  }

  const refund = await getStripe().refunds.create({
    payment_intent: payment.stripePaymentIntentId,
  })

  payment.status = refund.status === 'succeeded' ? 'refunded' : 'partial-refund'
  payment.refundStatus = refund.status ?? undefined
  await payment.save()

  if (refund.status === 'succeeded') {
    await Booking.findByIdAndUpdate(payment.booking, { status: 'cancelled', paymentStatus: 'refunded' })
  }

  const populated = await payment.populate({
    path: 'booking',
    populate: [
      { path: 'equipment', select: 'title images dailyRate' },
      { path: 'renter', select: 'name email' },
      { path: 'owner', select: 'name email' },
    ],
  })

  res.json({
    success: true,
    data: populated,
    statusCode: 200,
  })
})

export const stkPush = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { phone, bookingId } = req.body

  console.log('=== M-PESA STK PUSH ===')
  console.log('Request body:', { phone, bookingId })
  console.log('User:', req.user)

  if (!phone || !bookingId) {
    throw new ApiError(400, 'Phone number and booking ID are required')
  }

  const booking = await Booking.findById(bookingId)
    .populate('renter', 'name email')

  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.renter._id.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to pay for this booking')
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'Booking is not in pending status')
  }

  const amount = Math.round(booking.totalCost)
  const accountRef = `BOOK-${booking._id.toString().slice(-8)}`

  const result = await initiateSTKPush(
    phone,
    amount,
    accountRef,
    `Equipment Rental Payment - ${accountRef}`,
  )

  if (!result.success) {
    throw new ApiError(500, result.error ?? 'Failed to initiate STK push')
  }

  const platformFee = Math.round(booking.totalCost * 0.1 * 100) / 100
  const ownerPayout = booking.totalCost - platformFee

  await Payment.create({
    booking: bookingId,
    amount: booking.totalCost,
    platformFee,
    ownerPayout,
    status: 'pending',
    paymentMethod: 'mpesa',
    mpesaCheckoutRequestID: result.checkoutRequestID,
    mpesaMerchantRequestID: result.merchantRequestID,
    mpesaPhoneNumber: phone,
  })

  console.log('STK push initiated successfully:', { checkoutRequestID: result.checkoutRequestID })

  res.json({
    success: true,
    data: {
      message: 'STK push sent to your phone. Enter your M-Pesa PIN to complete payment.',
      checkoutRequestID: result.checkoutRequestID,
      merchantRequestID: result.merchantRequestID,
    },
    statusCode: 200,
  })
})

export const mpesaCallback = asyncHandler(async (req: AuthRequest, res: Response) => {
  console.log('=== M-PESA CALLBACK RECEIVED ===')
  console.log('Callback body:', JSON.stringify(req.body, null, 2))

  const parsed = parseMpesaCallback(req.body)

  if (!parsed.success) {
    console.log('Payment failed in callback:', parsed.resultDesc)
    if (parsed.checkoutRequestID) {
      await Payment.findOneAndUpdate(
        { mpesaCheckoutRequestID: parsed.checkoutRequestID },
        { status: 'failed', mpesaResultDesc: parsed.resultDesc },
      )
    }
    res.json({ ResultCode: 1, ResultDesc: 'Payment failed' })
    return
  }

  console.log('Payment successful. M-Pesa receipt:', parsed.mpesaReceiptNumber)

  const payment = await Payment.findOne({ mpesaCheckoutRequestID: parsed.checkoutRequestID })

  if (!payment) {
    console.error('Payment record not found for checkout:', parsed.checkoutRequestID)
    res.json({ ResultCode: 1, ResultDesc: 'Payment record not found' })
    return
  }

  payment.status = 'paid'
  payment.mpesaReceiptNumber = parsed.mpesaReceiptNumber
  payment.mpesaTransactionDate = parsed.transactionDate
  await payment.save()

  console.log('Payment updated:', { id: payment._id, receipt: parsed.mpesaReceiptNumber })

  const booking = await Booking.findById(payment.booking)
  if (booking) {
    booking.paymentStatus = 'paid'
    await booking.save()
    console.log('Booking payment status updated:', { id: booking._id, paymentStatus: 'paid' })
  }

  console.log('Callback processed successfully')
  res.json({ ResultCode: 0, ResultDesc: 'Success' })
})

export const stripeWebhook = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sig = req.headers['stripe-signature'] as string
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!endpointSecret) {
    throw new ApiError(500, 'Webhook secret not configured')
  }

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(req.body, sig, endpointSecret)
  } catch {
    res.status(400).json({ success: false, message: 'Invalid webhook signature' })
    return
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const bookingId = session.metadata?.bookingId

      if (bookingId && session.payment_intent) {
        const paymentIntentId = typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent.id

        await Payment.findOneAndUpdate(
          { stripeSessionId: session.id },
          {
            status: 'paid',
            stripePaymentIntentId: paymentIntentId,
          },
        )

        await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'paid' })
      }
      break
    }

    case 'checkout.session.expired': {
      const expiredSession = event.data.object as Stripe.Checkout.Session
      const expiredBookingId = expiredSession.metadata?.bookingId

      if (expiredBookingId) {
        await Payment.findOneAndUpdate(
          { stripeSessionId: expiredSession.id },
          { status: 'refunded' },
        )
      }
      break
    }
  }

  res.json({ received: true })
})
