import api from './axios'
import type { IEquipment, ApiResponse, PaginatedResponse } from '../types'
import type { ListingFormData } from '../utils/validation'

export async function getListings(params?: Record<string, string>): Promise<PaginatedResponse<IEquipment>> {
  const response = await api.get('/equipment', { params })
  return response.data
}

export async function getListingById(id: string): Promise<ApiResponse<IEquipment>> {
  const response = await api.get(`/equipment/${id}`)
  return response.data
}

export async function createListing(data: ListingFormData & { images?: string[] }): Promise<ApiResponse<IEquipment>> {
  const response = await api.post('/equipment', data)
  return response.data
}

export async function updateListing(id: string, data: Partial<ListingFormData>): Promise<ApiResponse<IEquipment>> {
  const response = await api.put(`/equipment/${id}`, data)
  return response.data
}

export async function deleteListing(id: string): Promise<ApiResponse<null>> {
  const response = await api.delete(`/equipment/${id}`)
  return response.data
}

export async function uploadListingImages(files: File[]): Promise<ApiResponse<{ urls: string[] }>> {
  const formData = new FormData()
  files.forEach((file) => formData.append('images', file))
  const response = await api.post('/equipment/upload-images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}
