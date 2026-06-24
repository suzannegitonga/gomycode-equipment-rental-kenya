import { useState, useMemo, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { Smartphone, Lock, Calendar } from 'lucide-react'
import { getListingById } from '../services/equipmentService'
import { createBooking, initiateSTKPush } from '../services/bookings'
import { useUIStore } from '../store/uiStore'
import type { IEquipment } from '../types'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'

export default function CheckoutPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addToast } = useUIStore()

  const [equipment, setEquipment] = useState<IEquipment | null>(null)
  const [loadingEquipment, setLoadingEquipment] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [phone, setPhone] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [bookingError, setBookingError] = useState<string | null>(null)

  const startDate = searchParams.get('startDate') ?? ''
  const endDate = searchParams.get('endDate') ?? ''

  useEffect(() => {
    console.log('Equipment ID from URL:', bookingId)
    if (!bookingId) {
      setError('No equipment ID provided')
      setLoadingEquipment(false)
      return
    }

    console.log('Fetching equipment...')
    setLoadingEquipment(true)
    setError(null)

    getListingById(bookingId)
      .then((response) => {
        console.log('Equipment data:', response.data)
        if (response.success && response.data) {
          setEquipment(response.data)
        } else {
          setError(response.message ?? 'Equipment not found')
        }
      })
      .catch((err) => {
        console.error('Error fetching equipment:', err)
        setError(err.response?.status === 404 ? 'Equipment not found' : 'Failed to load equipment details')
      })
      .finally(() => {
        setLoadingEquipment(false)
      })
  }, [bookingId])

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0
    const s = new Date(startDate)
    const e = new Date(endDate)
    return Math.max(0, Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)))
  }, [startDate, endDate])

  if (loadingEquipment) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 rounded bg-gray-200" />
          <div className="h-24 rounded-lg bg-gray-200" />
          <div className="h-32 rounded-lg bg-gray-200" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-semibold text-gray-900">{error}</h2>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/listings')}>
          Browse Equipment
        </Button>
      </div>
    )
  }

  if (!equipment) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Equipment not found</h2>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/listings')}>
          Browse Equipment
        </Button>
      </div>
    )
  }

  if (days <= 0) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Invalid dates selected</h2>
        <p className="mt-2 text-gray-500">Please go back and select valid rental dates.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(`/listings/${equipment._id}`)}>
          Back to Listing
        </Button>
      </div>
    )
  }

  const hasWeekly = equipment.weeklyRate && days >= 7
  const rentalTotal = days * equipment.dailyRate
  const weeklyTotal = hasWeekly
    ? Math.floor(days / 7) * equipment.weeklyRate! + (days % 7) * equipment.dailyRate
    : rentalTotal
  const platformFee = Math.round(weeklyTotal * 0.1 * 100) / 100
  const grandTotal = weeklyTotal + platformFee + equipment.securityDeposit

  const handlePay = async () => {
    if (!phone.trim()) {
      setPhoneError('Phone number is required')
      return
    }
    setPhoneError('')
    setSubmitting(true)

    console.log('Creating booking...')
    try {
      const bookingRes = await createBooking({
        equipmentId: equipment._id,
        startDate,
        endDate,
      })

      if (!bookingRes.success || !bookingRes.data) {
        console.error('Booking creation failed:', bookingRes.message)
        addToast('error', 'Failed to create booking')
        setSubmitting(false)
        return
      }

      console.log('Booking created:', bookingRes.data._id)

      const stkRes = await initiateSTKPush({
        phone: phone.trim(),
        bookingId: bookingRes.data._id,
      })

      console.log('STK push result:', stkRes)

      if (stkRes.success) {
        addToast('success', 'STK push sent! Check your phone and enter your M-Pesa PIN.')
        navigate('/booking/success')
      } else {
        addToast('error', stkRes.message ?? 'Payment initiation failed')
        navigate('/booking/failed')
      }
    } catch (err: any) {
      console.error('Payment error:', err)
      const status = err?.response?.status
      const message = err?.response?.data?.message ?? err?.message ?? 'Payment failed'
      if (status === 400) {
        setBookingError(message)
        addToast('error', message)
      } else {
        navigate('/booking/failed')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      <p className="mt-1 text-sm text-gray-500">Review your order and complete payment</p>

      {bookingError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {bookingError}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <div className="flex gap-4">
              <img
                src={equipment.images[0]}
                alt={equipment.title}
                className="h-24 w-24 rounded-lg object-cover"
              />
              <div>
                <h3 className="font-semibold text-gray-900">{equipment.title}</h3>
                <p className="text-sm text-gray-500">{equipment.location}</p>
                <p className="mt-1 text-sm text-gray-600">{equipment.owner.name}</p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="flex items-center gap-2 font-semibold text-gray-900">
              <Calendar className="h-5 w-5 text-indigo-500" />
              Rental Period
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Start Date</p>
                <p className="mt-1 font-medium text-gray-900">
                  {new Date(startDate).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">End Date</p>
                <p className="mt-1 font-medium text-gray-900">
                  {new Date(endDate).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
                  })}
                </p>
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {days} {days === 1 ? 'day' : 'days'}
            </p>
          </Card>

          <Card>
            <h3 className="flex items-center gap-2 font-semibold text-gray-900">
              <Smartphone className="h-5 w-5 text-green-600" />
              M-Pesa Payment
            </h3>
            <div className="mt-3 space-y-4">
              <Input
                label="Phone Number"
                placeholder="254708374149"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (phoneError) setPhoneError('')
                }}
                error={phoneError}
              />
              <p className="text-xs text-gray-400">
                Enter your M-Pesa registered phone number (e.g. 254708374149)
              </p>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24">
            <Card>
              <h3 className="font-semibold text-gray-900">Order Summary</h3>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    ${equipment.dailyRate} x {days} {days === 1 ? 'day' : 'days'}
                  </span>
                  <span className="text-gray-900">${rentalTotal}</span>
                </div>
                {hasWeekly && (
                  <div className="flex justify-between text-green-600">
                    <span>Weekly discount</span>
                    <span>-${rentalTotal - weeklyTotal}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform fee (10%)</span>
                  <span className="text-gray-900">${platformFee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Security deposit</span>
                  <span className="text-gray-900">${equipment.securityDeposit}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span>${grandTotal}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Deposit refundable upon return
                  </p>
                </div>
              </div>

              <Button fullWidth className="mt-6" onClick={handlePay} loading={submitting}>
                <Smartphone className="mr-1 h-4 w-4" />
                {submitting ? 'Sending M-Pesa prompt to your phone...' : `Pay $${grandTotal} with M-Pesa`}
              </Button>

              <div className="mt-4 flex items-center justify-center gap-1 text-xs text-gray-400">
                <Lock className="h-3 w-3" />
                Secured by M-Pesa Daraja API
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
