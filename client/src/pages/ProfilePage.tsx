import { useState, useRef } from 'react'
import { Camera, Save, Lock } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { profileSchema, changePasswordSchema } from '../utils/validation'
import { updateProfile, changePassword, uploadProfilePicture } from '../services/auth'
import { Button, Input, Card } from '../components'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const { addToast } = useUIStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({})
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)

  if (!user) return null

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setProfileErrors({})

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
    }

    const result = profileSchema.safeParse(data)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setProfileErrors(fieldErrors)
      return
    }

    setProfileLoading(true)
    try {
      const response = await updateProfile(result.data)
      if (response.success && response.data) {
        updateUser(response.data)
        addToast('success', 'Profile updated successfully')
      }
    } catch {
      addToast('error', 'Failed to update profile')
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPasswordErrors({})

    const formData = new FormData(e.currentTarget)
    const data = {
      currentPassword: formData.get('currentPassword') as string,
      newPassword: formData.get('newPassword') as string,
      confirmNewPassword: formData.get('confirmNewPassword') as string,
    }

    const result = changePasswordSchema.safeParse(data)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setPasswordErrors(fieldErrors)
      return
    }

    setPasswordLoading(true)
    try {
      await changePassword(result.data)
      addToast('success', 'Password changed successfully')
      e.currentTarget.reset()
    } catch {
      addToast('error', 'Failed to change password')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadLoading(true)
    try {
      const response = await uploadProfilePicture(file)
      if (response.success && response.data) {
        updateUser({ profilePic: response.data.url })
        addToast('success', 'Profile picture updated')
      }
    } catch {
      addToast('error', 'Failed to upload picture')
    } finally {
      setUploadLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account details and password
        </p>
      </div>

      {/* Profile Picture */}
      <Card>
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-2xl font-bold text-indigo-600">
              {user.profilePic ? (
                <img src={user.profilePic} alt="" className="h-full w-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadLoading}
              className="absolute bottom-0 right-0 rounded-full bg-indigo-600 p-1.5 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <div>
            <p className="font-medium text-gray-900">{user.name}</p>
            <p className="text-sm text-gray-500 capitalize">{user.role}</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleProfilePicUpload}
          />
        </div>
      </Card>

      {/* Edit Profile */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          <Save className="mr-2 inline h-5 w-5" />
          Edit Profile
        </h2>
        <form onSubmit={handleProfileSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            name="name"
            defaultValue={user.name}
            error={profileErrors.name}
          />
          <Input
            label="Email"
            name="email"
            type="email"
            defaultValue={user.email}
            error={profileErrors.email}
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            defaultValue={user.phone ?? ''}
            placeholder="+1 (555) 000-0000"
            error={profileErrors.phone}
          />
          <Button type="submit" loading={profileLoading}>
            Save Changes
          </Button>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          <Lock className="mr-2 inline h-5 w-5" />
          Change Password
        </h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
          <Input
            label="Current Password"
            name="currentPassword"
            type="password"
            error={passwordErrors.currentPassword}
          />
          <Input
            label="New Password"
            name="newPassword"
            type="password"
            error={passwordErrors.newPassword}
          />
          <Input
            label="Confirm New Password"
            name="confirmNewPassword"
            type="password"
            error={passwordErrors.confirmNewPassword}
          />
          <Button type="submit" loading={passwordLoading}>
            Change Password
          </Button>
        </form>
      </Card>
    </div>
  )
}
