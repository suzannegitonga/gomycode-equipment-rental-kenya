import api from './axios'
import type { IPayment, ApiResponse } from '../types'

export async function createCheckoutSession(data: {
  bookingId: string
  couponCode?: string
}): Promise<ApiResponse<{ sessionUrl: string; sessionId: string }>> {
  const response = await api.post('/payments/create-checkout-session', data)
  return response.data
}

export async function getPaymentHistory(): Promise<ApiResponse<IPayment[]>> {
  const response = await api.get('/payments/history')
  return response.data
}

export async function processRefund(paymentId: string): Promise<ApiResponse<IPayment>> {
  const response = await api.post(`/payments/refund`, { paymentId })
  return response.data
}
