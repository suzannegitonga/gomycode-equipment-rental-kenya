import api from './axios'
import type { IUser, ApiResponse } from '../types'
import type { LoginFormData, RegisterFormData } from '../utils/validation'

export async function loginUser(data: LoginFormData): Promise<ApiResponse<{ user: IUser; token: string }>> {
  const response = await api.post('/auth/login', data)
  return response.data
}

export async function registerUser(data: RegisterFormData): Promise<ApiResponse<{ user: IUser; token: string }>> {
  const response = await api.post('/auth/register', data)
  return response.data
}

export async function verifyEmail(token: string): Promise<ApiResponse<{ message: string }>> {
  const response = await api.post('/auth/verify-email', { token })
  return response.data
}

export async function getCurrentUser(): Promise<ApiResponse<IUser>> {
  const response = await api.get('/auth/me')
  return response.data
}

export async function updateProfile(data: Partial<IUser>): Promise<ApiResponse<IUser>> {
  const response = await api.put('/auth/me', data)
  return response.data
}

export async function changePassword(data: { currentPassword: string; newPassword: string }): Promise<ApiResponse<{ message: string }>> {
  const response = await api.put('/auth/change-password', data)
  return response.data
}

export async function uploadProfilePicture(file: File): Promise<ApiResponse<{ url: string }>> {
  const formData = new FormData()
  formData.append('profilePic', file)
  const response = await api.post('/auth/upload-profile-pic', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}
