import { useNavigate } from 'react-router-dom'
import { Clock, ArrowRight } from 'lucide-react'
import Button from '../components/Button'
import Card from '../components/Card'

export default function BookingPendingPage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Clock className="mx-auto h-20 w-20 text-yellow-500" />
      <h1 className="mt-6 text-2xl font-bold text-gray-900">Booking Pending Approval</h1>
      <p className="mt-2 text-gray-600">
        Your booking request has been submitted. The owner needs to review and approve it before it's confirmed.
      </p>

      <Card className="mt-8 text-left">
        <h3 className="font-semibold text-gray-900">What to expect</h3>
        <ul className="mt-3 space-y-3 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 text-indigo-500" />
            Owners typically respond within 24 hours
          </li>
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 text-indigo-500" />
            You'll receive an email notification when your booking is approved
          </li>
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 text-indigo-500" />
            No payment is processed until the owner approves
          </li>
        </ul>
      </Card>

      <div className="mt-8 space-y-3">
        <Button fullWidth onClick={() => navigate('/renter/bookings')}>
          View My Bookings
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <Button fullWidth variant="outline" onClick={() => navigate('/listings')}>
          Browse More Equipment
        </Button>
      </div>
    </div>
  )
}
