import { useState, useMemo } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { Shield, Calendar, Tag, CreditCard, Lock } from 'lucide-react'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { mockListings } from '../types/mockData'
import { useUIStore } from '../store/uiStore'
import { createBooking, getMyBookings } from '../services/bookings'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY ?? 'pk_test_placeholder')

export default function CheckoutPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addToast } = useUIStore()

  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [loading, setLoading] = useState(false)

  const equipment = mockListings.find((l) => l._id === bookingId)
  const startDate = searchParams.get('startDate') ?? ''
  const endDate = searchParams.get('endDate') ?? ''

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0
    const s = new Date(startDate)
    const e = new Date(endDate)
    return Math.max(0, Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)))
  }, [startDate, endDate])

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

  const handleApplyCoupon = () => {
    if (couponCode.trim()) {
      setCouponApplied(true)
      addToast('success', 'Coupon applied! (UI only)')
    }
  }

  const handlePay = async () => {
    setLoading(true)
    try {
      const response = await createBooking({
        equipmentId: equipment._id,
        startDate,
        endDate,
      })
      if (response.success && response.data) {
        navigate('/booking/success')
      }
    } catch {
      navigate('/booking/failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      <p className="mt-1 text-sm text-gray-500">Review your order and complete payment</p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Main - Booking Details */}
        <div className="space-y-6 lg:col-span-3">
          {/* Equipment Summary */}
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

          {/* Rental Dates */}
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
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">End Date</p>
                <p className="mt-1 font-medium text-gray-900">
                  {new Date(endDate).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {days} {days === 1 ? 'day' : 'days'}
            </p>
          </Card>

          {/* Coupon Code */}
          <Card>
            <h3 className="flex items-center gap-2 font-semibold text-gray-900">
              <Tag className="h-5 w-5 text-indigo-500" />
              Coupon Code
            </h3>
            <div className="mt-3 flex gap-2">
              <Input
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                disabled={couponApplied}
              />
              <Button
                variant="outline"
                onClick={handleApplyCoupon}
                disabled={couponApplied || !couponCode.trim()}
              >
                {couponApplied ? 'Applied' : 'Apply'}
              </Button>
            </div>
          </Card>

          {/* Payment Method */}
          <Card>
            <h3 className="flex items-center gap-2 font-semibold text-gray-900">
              <CreditCard className="h-5 w-5 text-indigo-500" />
              Payment Method
            </h3>
            <div className="mt-3 rounded-lg border border-gray-200 p-4">
              <Elements stripe={stripePromise}>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <input
                      type="radio"
                      name="payment"
                      defaultChecked
                      className="text-indigo-600"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Credit / Debit Card</p>
                      <p className="text-xs text-gray-500">Pay securely with Stripe</p>
                    </div>
                    <Lock className="ml-auto h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
                    <input type="radio" name="payment" className="text-indigo-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">PayPal</p>
                      <p className="text-xs text-gray-500">Coming soon</p>
                    </div>
                  </div>
                </div>
              </Elements>
            </div>
          </Card>
        </div>

        {/* Sidebar - Order Summary */}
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

              <Button fullWidth className="mt-6" onClick={handlePay} loading={loading}>
                <Lock className="mr-1 h-4 w-4" />
                Pay ${grandTotal}
              </Button>

              <div className="mt-4 flex items-center justify-center gap-1 text-xs text-gray-400">
                <Shield className="h-3 w-3" />
                Secured by Stripe
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
