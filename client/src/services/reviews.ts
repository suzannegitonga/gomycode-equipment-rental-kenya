import api from './axios'
import type { IReview, ApiResponse } from '../types'

export async function createReview(data: {
  bookingId: string
  rating: number
  comment: string
}): Promise<ApiResponse<IReview>> {
  const response = await api.post('/reviews', data)
  return response.data
}

export async function getEquipmentReviews(
  equipmentId: string,
): Promise<ApiResponse<IReview[]>> {
  const response = await api.get(`/reviews/equipment/${equipmentId}`)
  return response.data
}

export async function getMyReviews(): Promise<ApiResponse<IReview[]>> {
  const response = await api.get('/reviews/my-reviews')
  return response.data
}
