import axios from 'axios'
import { type Response } from 'express'
import Payment from '../models/Payment.js'
import Booking from '../models/Booking.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import type { AuthRequest } from '../types/index.js'

const SANDBOX_URL = 'https://sandbox.safaricom.co.ke'

let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    console.log('Using cached M-Pesa access token')
    return cachedToken.token
  }

  const consumerKey = process.env.MPESA_CONSUMER_KEY
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET

  console.log('Getting M-Pesa OAuth token...')
  console.log('Consumer Key:', consumerKey ? consumerKey.slice(0, 6) + '...' : 'NOT SET')
  console.log('Consumer Secret:', consumerSecret ? consumerSecret.slice(0, 6) + '...' : 'NOT SET')

  if (!consumerKey || !consumerSecret) {
    throw new ApiError(500, 'M-Pesa consumer key or secret not configured')
  }

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64')

  try {
    const response = await axios.get(
      `${SANDBOX_URL}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${auth}` } },
    )

    console.log('OAuth token response:', response.status, response.statusText)

    const token = response.data.access_token
    const expiresIn = response.data.expires_in ?? 3599

    cachedToken = { token, expiresAt: Date.now() + (expiresIn - 60) * 1000 }

    console.log('M-Pesa access token obtained successfully')
    return token
  } catch (error: any) {
    console.error('Error getting M-Pesa access token:')
    console.error('Status:', error.response?.status)
    console.error('Data:', JSON.stringify(error.response?.data, null, 2))
    console.error('Message:', error.message)
    throw new ApiError(500, 'Failed to obtain M-Pesa access token')
  }
}

function generateTimestamp(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${year}${month}${day}${hours}${minutes}${seconds}`
}

function generatePassword(shortCode: string, passkey: string, timestamp: string): string {
  const raw = shortCode + passkey + timestamp
  return Buffer.from(raw).toString('base64')
}

function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) return '254' + cleaned.slice(1)
  if (cleaned.startsWith('+254')) return cleaned.slice(1)
  if (cleaned.startsWith('254')) return cleaned
  return '254' + cleaned
}

export const initiateSTKPush = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { phone, bookingId } = req.body

  console.log('=== M-PESA INITIATE STK PUSH ===')
  console.log('Request body:', { phone, bookingId })
  console.log('User:', req.user)

  if (!phone || !bookingId) {
    throw new ApiError(400, 'Phone number and booking ID are required')
  }

  let booking
  try {
    booking = await Booking.findById(bookingId)
      .populate('renter', 'name email')
  } catch (err: any) {
    console.error('Error fetching booking:', err.message)
    throw new ApiError(500, 'Failed to fetch booking')
  }

  if (!booking) {
    throw new ApiError(404, 'Booking not found')
  }

  if (booking.renter._id.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to pay for this booking')
  }

  if (booking.status !== 'pending') {
    throw new ApiError(400, 'Booking is not in pending status')
  }

  const token = await getAccessToken()
  console.log('Using token:', token ? token.slice(0, 10) + '...' : 'NONE')

  const shortCode = process.env.MPESA_SHORTCODE ?? '174379'
  const passkey = process.env.MPESA_PASSKEY ?? 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919'
  const callbackUrl = process.env.MPESA_CALLBACK_URL

  if (!callbackUrl) {
    throw new ApiError(500, 'M-Pesa callback URL not configured')
  }

  const timestamp = generateTimestamp()
  const password = generatePassword(shortCode, passkey, timestamp)
  const formattedPhone = formatPhoneNumber(phone)
  const amount = Math.round(booking.totalCost)
  const accountRef = `BOOK-${booking._id.toString().slice(-8)}`

  console.log('STK Push payload:')
  console.log('  BusinessShortCode:', shortCode)
  console.log('  Password:', password.slice(0, 10) + '...')
  console.log('  Timestamp:', timestamp)
  console.log('  Amount:', amount)
  console.log('  PartyA:', formattedPhone)
  console.log('  PartyB:', shortCode)
  console.log('  PhoneNumber:', formattedPhone)
  console.log('  CallBackURL:', callbackUrl)
  console.log('  AccountReference:', accountRef)

  try {
    const response = await axios.post(
      `${SANDBOX_URL}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: formattedPhone,
        PartyB: shortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: callbackUrl,
        AccountReference: accountRef,
        TransactionDesc: 'Payment for equipment rental',
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    )

    console.log('STK Push response status:', response.status)
    console.log('STK Push response data:', JSON.stringify(response.data, null, 2))

    if (response.data.ResponseCode !== '0') {
      console.error('STK Push failed:', response.data.ResponseDescription)
      throw new ApiError(500, response.data.ResponseDescription ?? 'STK push failed')
    }

    const checkoutRequestID = response.data.CheckoutRequestID
    const merchantRequestID = response.data.MerchantRequestID

    const platformFee = Math.round(booking.totalCost * 0.1 * 100) / 100
    const ownerPayout = booking.totalCost - platformFee

    await Payment.create({
      booking: bookingId,
      amount: booking.totalCost,
      platformFee,
      ownerPayout,
      status: 'pending',
      paymentMethod: 'mpesa',
      mpesaCheckoutRequestID: checkoutRequestID,
      mpesaMerchantRequestID: merchantRequestID,
      mpesaPhoneNumber: formattedPhone,
    })

    console.log('Payment record created. CheckoutRequestID:', checkoutRequestID)

    res.json({
      success: true,
      data: {
        message: 'STK push sent to your phone. Enter your M-Pesa PIN to complete payment.',
        checkoutRequestID,
        merchantRequestID,
      },
      statusCode: 200,
    })
  } catch (error: any) {
    console.error('STK Push error:')
    console.error('  Status:', error.response?.status)
    console.error('  Data:', JSON.stringify(error.response?.data, null, 2))
    console.error('  Message:', error.message)
    if (error instanceof ApiError) throw error
    throw new ApiError(500, error.response?.data?.errorMessage ?? 'Failed to initiate STK push')
  }
})

export const handleCallback = asyncHandler(async (req: AuthRequest, res: Response) => {
  console.log('=== M-PESA CALLBACK RECEIVED ===')
  console.log('Full callback body:', JSON.stringify(req.body, null, 2))
  console.log('M-Pesa Environment:', process.env.NODE_ENV)

  const body = req.body?.Body
  const stkCallback = body?.stkCallback

  if (!stkCallback) {
    console.error('Invalid callback structure - missing Body.stkCallback')
    console.error('Raw body:', JSON.stringify(req.body))
    res.json({ ResultCode: 1, ResultDesc: 'Invalid callback structure' })
    return
  }

  const resultCode = stkCallback.ResultCode
  const resultDesc = stkCallback.ResultDesc
  const checkoutRequestID = stkCallback.CheckoutRequestID

  console.log('Callback result:', { resultCode, resultDesc, checkoutRequestID })

  const isDev = process.env.NODE_ENV === 'development'
  const isSuccess = resultCode === 0 || (isDev && resultCode === 1037)

  if (isDev && resultCode === 1037) {
    console.log('Sandbox mode: Accepting payment for testing')
  }

  if (!isSuccess) {
    console.log('Payment failed:', resultDesc)
    if (checkoutRequestID) {
      await Payment.findOneAndUpdate(
        { mpesaCheckoutRequestID: checkoutRequestID },
        { status: 'failed', mpesaResultDesc: resultDesc },
      )
    }
    res.json({ ResultCode: 1, ResultDesc: 'Payment failed' })
    return
  }

  const metadata: Record<string, string> = {}
  if (stkCallback.CallbackMetadata?.Item) {
    for (const item of stkCallback.CallbackMetadata.Item) {
      metadata[item.Name] = String(item.Value ?? '')
    }
  }

  console.log('Callback metadata:', metadata)

  const mpesaReceiptNumber = metadata.MpesaReceiptNumber
  const transactionDate = metadata.TransactionDate

  console.log('Payment successful. M-Pesa receipt:', mpesaReceiptNumber)

  const payment = await Payment.findOne({ mpesaCheckoutRequestID: checkoutRequestID })

  if (!payment) {
    console.error('Payment record not found for checkoutRequestID:', checkoutRequestID)
    res.json({ ResultCode: 1, ResultDesc: 'Payment record not found' })
    return
  }

  payment.status = 'paid'
  payment.mpesaReceiptNumber = mpesaReceiptNumber
  payment.mpesaTransactionDate = transactionDate
  await payment.save()

  console.log('Payment updated:', { id: payment._id, receipt: mpesaReceiptNumber })

  const booking = await Booking.findById(payment.booking)
  if (booking) {
    booking.paymentStatus = 'paid'
    await booking.save()
    console.log('Booking payment status updated:', { id: booking._id, paymentStatus: 'paid' })
  }

  console.log('Callback processed successfully')
  res.json({ ResultCode: 0, ResultDesc: 'Success' })
})
