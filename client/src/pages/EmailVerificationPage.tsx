import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Mail, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { useUIStore } from '../store/uiStore'
import { verifyEmail } from '../services/auth'
import { Button } from '../components'

export default function EmailVerificationPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState('')
  const { addToast } = useUIStore()
  const navigate = useNavigate()

  const handleVerify = async () => {
    if (!token) {
      setError('No verification token found. Check your email for the link.')
      return
    }

    setVerifying(true)
    try {
      const response = await verifyEmail(token)
      if (response.success) {
        setVerified(true)
        addToast('success', 'Email verified successfully!')
      }
    } catch {
      setError('Verification failed. The link may have expired.')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="space-y-6 text-center">
      {verified ? (
        <>
          <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
          <h1 className="text-2xl font-bold text-gray-900">Email Verified!</h1>
          <p className="text-sm text-gray-600">
            Your email has been successfully verified. You can now access all features.
          </p>
          <Button onClick={() => navigate('/login')}>Go to Login</Button>
        </>
      ) : error ? (
        <>
          <XCircle className="mx-auto h-16 w-16 text-red-500" />
          <h1 className="text-2xl font-bold text-gray-900">Verification Failed</h1>
          <p className="text-sm text-gray-600">{error}</p>
          <Button variant="outline" onClick={() => navigate('/login')}>
            Back to Login
          </Button>
        </>
      ) : (
        <>
          <Mail className="mx-auto h-16 w-16 text-indigo-500" />
          <h1 className="text-2xl font-bold text-gray-900">Verify Your Email</h1>
          <p className="text-sm text-gray-600">
            Click the button below to verify your email address and activate your account.
          </p>
          <Button onClick={handleVerify} loading={verifying}>
            {verifying ? 'Verifying...' : 'Verify Email'}
          </Button>
          <p className="text-xs text-gray-500">
            Didn&apos;t receive an email?{' '}
            <button className="font-medium text-indigo-600 hover:text-indigo-500">
              Resend
            </button>
          </p>
        </>
      )}
    </div>
  )
}
