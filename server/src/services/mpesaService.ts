import axios from 'axios'
import CryptoJS from 'crypto-js'

const SANDBOX_BASE_URL = 'https://sandbox.safaricom.co.ke'
const PRODUCTION_BASE_URL = 'https://api.safaricom.co.ke'

function getBaseUrl(): string {
  return process.env.MPESA_ENVIRONMENT === 'production'
    ? PRODUCTION_BASE_URL
    : SANDBOX_BASE_URL
}

let cachedToken: { token: string; expiresAt: number } | null = null

export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token
  }

  const consumerKey = process.env.MPESA_CONSUMER_KEY
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET

  if (!consumerKey || !consumerSecret) {
    throw new Error('M-Pesa consumer key or secret not configured')
  }

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64')

  try {
    const response = await axios.get(
      `${getBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${auth}` } },
    )

    const token = response.data.access_token
    const expiresIn = response.data.expires_in ?? 3599

    cachedToken = { token, expiresAt: Date.now() + (expiresIn - 60) * 1000 }

    console.log('M-Pesa access token obtained successfully')
    return token
  } catch (error: any) {
    console.error('Error getting M-Pesa access token:', error.response?.data ?? error.message)
    throw new Error('Failed to obtain M-Pesa access token')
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
  return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(raw))
}

function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    return '254' + cleaned.slice(1)
  }
  if (cleaned.startsWith('254')) {
    return cleaned
  }
  if (cleaned.startsWith('+254')) {
    return cleaned.slice(1)
  }
  return '254' + cleaned
}

export async function initiateSTKPush(
  phone: string,
  amount: number,
  accountReference: string,
  transactionDesc: string,
): Promise<{
  success: boolean
  checkoutRequestID?: string
  merchantRequestID?: string
  responseDescription?: string
  error?: string
}> {
  const token = await getAccessToken()

  const shortCode = process.env.MPESA_SHORTCODE
  const passkey = process.env.MPESA_PASSKEY
  const callbackUrl = process.env.MPESA_CALLBACK_URL

  if (!shortCode || !passkey || !callbackUrl) {
    throw new Error('M-Pesa shortcode, passkey, or callback URL not configured')
  }

  const timestamp = generateTimestamp()
  const password = generatePassword(shortCode, passkey, timestamp)
  const formattedPhone = formatPhoneNumber(phone)

  console.log('Initiating M-Pesa STK Push:', {
    phone: formattedPhone,
    amount,
    accountReference,
    shortCode,
    timestamp,
  })

  try {
    const response = await axios.post(
      `${getBaseUrl()}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount),
        PartyA: formattedPhone,
        PartyB: shortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: callbackUrl,
        AccountReference: accountReference,
        TransactionDesc: transactionDesc,
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } },
    )

    console.log('M-Pesa STK Push response:', response.data)

    if (response.data.ResponseCode === '0') {
      return {
        success: true,
        checkoutRequestID: response.data.CheckoutRequestID,
        merchantRequestID: response.data.MerchantRequestID,
        responseDescription: response.data.ResponseDescription,
      }
    }

    return {
      success: false,
      error: response.data.ResponseDescription ?? 'STK push failed',
    }
  } catch (error: any) {
    console.error('Error initiating M-Pesa STK push:', error.response?.data ?? error.message)
    return { success: false, error: error.response?.data?.errorMessage ?? 'Failed to initiate payment' }
  }
}

export async function queryStatus(
  checkoutRequestID: string,
): Promise<{
  success: boolean
  resultCode?: string
  resultDesc?: string
  amount?: number
  mpesaReceiptNumber?: string
  transactionDate?: string
  phoneNumber?: string
  error?: string
}> {
  const token = await getAccessToken()

  const shortCode = process.env.MPESA_SHORTCODE
  const passkey = process.env.MPESA_PASSKEY

  if (!shortCode || !passkey) {
    throw new Error('M-Pesa shortcode or passkey not configured')
  }

  const timestamp = generateTimestamp()
  const password = generatePassword(shortCode, passkey, timestamp)

  console.log('Querying M-Pesa transaction status:', { checkoutRequestID })

  try {
    const response = await axios.post(
      `${getBaseUrl()}/mpesa/stkpushquery/v1/query`,
      {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestID,
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } },
    )

    console.log('M-Pesa query response:', response.data)

    if (response.data.ResponseCode === '0') {
      const resultCode = response.data.ResultCode
      if (resultCode === '0') {
        return {
          success: true,
          resultCode,
          resultDesc: response.data.ResultDesc,
          amount: response.data.Amount,
          mpesaReceiptNumber: response.data.MpesaReceiptNumber,
          transactionDate: response.data.TransactionDate,
          phoneNumber: response.data.PhoneNumber,
        }
      }
      return { success: false, resultCode, resultDesc: response.data.ResultDesc }
    }

    return { success: false, error: response.data.ResponseDescription ?? 'Query failed' }
  } catch (error: any) {
    console.error('Error querying M-Pesa status:', error.response?.data ?? error.message)
    return { success: false, error: error.response?.data?.errorMessage ?? 'Failed to query payment status' }
  }
}

export function handleCallback(callbackData: any): {
  success: boolean
  checkoutRequestID?: string
  resultCode?: string
  resultDesc?: string
  amount?: number
  mpesaReceiptNumber?: string
  transactionDate?: string
  phoneNumber?: string
} {
  console.log('M-Pesa callback received:', JSON.stringify(callbackData, null, 2))

  const body = callbackData?.Body
  const stkCallback = body?.stkCallback

  if (!stkCallback) {
    console.error('Invalid M-Pesa callback structure - missing stkCallback')
    return { success: false }
  }

  const resultCode = stkCallback.ResultCode
  const resultDesc = stkCallback.ResultDesc
  const checkoutRequestID = stkCallback.CheckoutRequestID

  if (resultCode !== 0) {
    console.error('M-Pesa callback with error:', { resultCode, resultDesc })
    return { success: false, checkoutRequestID, resultCode: String(resultCode), resultDesc }
  }

  const metadata: Record<string, string> = {}
  if (stkCallback.CallbackMetadata?.Item) {
    for (const item of stkCallback.CallbackMetadata.Item) {
      metadata[item.Name] = item.Value ?? item.Value
    }
  }

  console.log('M-Pesa callback metadata:', metadata)

  return {
    success: true,
    checkoutRequestID,
    resultCode: '0',
    resultDesc,
    amount: metadata.Amount ? Number(metadata.Amount) : undefined,
    mpesaReceiptNumber: metadata.MpesaReceiptNumber,
    transactionDate: metadata.TransactionDate,
    phoneNumber: metadata.PhoneNumber,
  }
}
