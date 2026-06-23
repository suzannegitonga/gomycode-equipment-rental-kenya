import { useNavigate } from 'react-router-dom'
import { XCircle, AlertTriangle } from 'lucide-react'
import Button from '../components/Button'
import Card from '../components/Card'

export default function BookingFailurePage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <XCircle className="mx-auto h-20 w-20 text-red-500" />
      <h1 className="mt-6 text-2xl font-bold text-gray-900">Payment Failed</h1>
      <p className="mt-2 text-gray-600">
        Something went wrong while processing your payment. Your card has not been charged.
      </p>

      <Card className="mt-8 text-left">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-yellow-500" />
          <div className="text-sm text-gray-600">
            <p className="font-medium text-gray-900">Common reasons:</p>
            <ul className="mt-1 list-inside list-disc space-y-1">
              <li>Insufficient funds</li>
              <li>Card declined by bank</li>
              <li>Incorrect card details</li>
              <li>Payment timeout</li>
            </ul>
          </div>
        </div>
      </Card>

      <div className="mt-8 space-y-3">
        <Button fullWidth onClick={() => navigate(-1)}>
          Try Again
        </Button>
        <Button fullWidth variant="outline" onClick={() => navigate('/renter/bookings')}>
          View My Bookings
        </Button>
      </div>
    </div>
  )
}
