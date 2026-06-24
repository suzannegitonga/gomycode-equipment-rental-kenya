import api from './axios'
import type { IBooking, ApiResponse } from '../types'

export async function createBooking(data: {
  equipmentId: string
  startDate: string
  endDate: string
  totalCost?: number
}): Promise<ApiResponse<IBooking>> {
  const response = await api.post('/bookings', data)
  return response.data
}

export async function approveBooking(id: string): Promise<ApiResponse<IBooking>> {
  const response = await api.put(`/bookings/${id}/approve`)
  return response.data
}

export async function rejectBooking(id: string): Promise<ApiResponse<IBooking>> {
  const response = await api.put(`/bookings/${id}/reject`)
  return response.data
}

export async function completeBooking(id: string): Promise<ApiResponse<IBooking>> {
  const response = await api.put(`/bookings/${id}/complete`)
  return response.data
}

export async function getMyBookings(): Promise<ApiResponse<IBooking[]>> {
  const response = await api.get('/bookings/my-bookings')
  return response.data
}

export async function getMyRentals(): Promise<ApiResponse<IBooking[]>> {
  const response = await api.get('/bookings/my-rentals')
  return response.data
}

export async function cancelBooking(id: string): Promise<ApiResponse<IBooking>> {
  const response = await api.put(`/bookings/${id}/cancel`)
  return response.data
}

export async function initiateSTKPush(data: {
  phone: string
  bookingId: string
}): Promise<ApiResponse<{ checkoutRequestID: string; merchantRequestID: string }>> {
  const response = await api.post('/payments/stk-push', data)
  return response.data
}
