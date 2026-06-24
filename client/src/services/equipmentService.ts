import api from './axios'
import type { IEquipment, ApiResponse, PaginatedResponse } from '../types'

export async function getListings(params?: Record<string, string>): Promise<PaginatedResponse<IEquipment>> {
  const response = await api.get('/equipment', { params })
  return response.data
}

export async function getListingById(id: string): Promise<ApiResponse<IEquipment>> {
  const response = await api.get(`/equipment/${id}`)
  return response.data
}

export async function createListing(formData: FormData): Promise<ApiResponse<IEquipment>> {
  const response = await api.post('/equipment', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}
