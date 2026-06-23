import { useNavigate } from 'react-router-dom'
import { CheckCircle, ArrowRight } from 'lucide-react'
import Button from '../components/Button'
import Card from '../components/Card'

export default function BookingSuccessPage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <CheckCircle className="mx-auto h-20 w-20 text-green-500" />
      <h1 className="mt-6 text-2xl font-bold text-gray-900">Payment Successful!</h1>
      <p className="mt-2 text-gray-600">
        Your booking has been confirmed. You'll receive a confirmation email shortly.
      </p>

      <Card className="mt-8 text-left">
        <h3 className="font-semibold text-gray-900">What happens next?</h3>
        <ol className="mt-3 space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-600">1</span>
            The owner will review and approve your booking request
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-600">2</span>
            Coordinate pickup or delivery with the owner
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-600">3</span>
            Return the equipment on time to get your deposit back
          </li>
        </ol>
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
