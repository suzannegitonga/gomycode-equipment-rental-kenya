import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { Upload, X, ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react'
import { useUIStore } from '../store/uiStore'
import { listingSchema } from '../utils/validation'
import { createListing } from '../services/equipmentService'
import { mockListingsCategories } from '../types/mockData'
import Button from '../components/Button'
import Input from '../components/Input'
import Select from '../components/Select'
import Card from '../components/Card'

interface SpecEntry {
  key: string
  value: string
}

const steps = ['Basic Info', 'Details & Specs', 'Pricing', 'Images']

export default function CreateListingPage() {
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [specs, setSpecs] = useState<SpecEntry[]>([{ key: '', value: '' }])
  const { addToast } = useUIStore()
  const navigate = useNavigate()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = [...images, ...acceptedFiles].slice(0, 10)
    setImages(newFiles)
    setImagePreviews(newFiles.map((f) => URL.createObjectURL(f)))
  }, [images])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 10,
    maxSize: 5 * 1024 * 1024,
  })

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    setImages(newImages)
    setImagePreviews(newImages.map((f) => URL.createObjectURL(f)))
  }

  const addSpec = () => setSpecs([...specs, { key: '', value: '' }])
  const removeSpec = (index: number) => {
    if (specs.length > 1) setSpecs(specs.filter((_, i) => i !== index))
  }
  const updateSpec = (index: number, field: 'key' | 'value', val: string) => {
    const updated = [...specs]
    updated[index] = { ...updated[index], [field]: val }
    setSpecs(updated)
  }

  const handleNext = () => {
    setStep((s) => Math.min(s + 1, steps.length - 1))
  }

  const handleBack = () => {
    setStep((s) => Math.max(s - 1, 0))
  }

 const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()

  console.log('Current step:', step, 'Total steps:', steps.length)

  // Only proceed to next step if not on the last step
  if (step < steps.length - 1) {
    console.log('Moving to next step')
    handleNext()
    return
  }

  console.log('On final step, validating and submitting...')

  setErrors({})

  // Validate that images are uploaded
  if (images.length === 0) {
    setErrors({ images: 'Please upload at least one image' })
    addToast('error', 'Please upload at least one image')
    return
  }

  const formData = new FormData(e.currentTarget)
  const specsObj: Record<string, string> = {}
  specs.forEach((s) => {
    if (s.key.trim()) specsObj[s.key.trim()] = s.value.trim()
  })

  const data = {
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    category: formData.get('category') as string,
    condition: formData.get('condition') as string as any,
    dailyRate: Number(formData.get('dailyRate')), // Convert to number
    weeklyRate: formData.get('weeklyRate') ? Number(formData.get('weeklyRate')) : undefined,
    securityDeposit: Number(formData.get('securityDeposit')), // Convert to number
    location: formData.get('location') as string,
    specs: specsObj,
  }

  console.log('Form data being validated:', data)
  console.log('Images to upload:', images.length)

  const result = listingSchema.safeParse(data)
  if (!result.success) {
    console.log('Validation failed:', result.error.issues)
    const fieldErrors: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const field = issue.path[0] as string
      if (!fieldErrors[field]) fieldErrors[field] = issue.message
    }
    setErrors(fieldErrors)
    addToast('error', 'Please fix the form errors')
    return
  }

  console.log('Validation passed, creating listing...')

  setLoading(true)
  try {
    const multipart = new FormData()
    multipart.append('title', result.data.title)
    multipart.append('description', result.data.description)
    multipart.append('category', result.data.category)
    multipart.append('condition', result.data.condition)
    multipart.append('dailyRate', String(result.data.dailyRate))
    if (result.data.weeklyRate) multipart.append('weeklyRate', String(result.data.weeklyRate))
    multipart.append('securityDeposit', String(result.data.securityDeposit))
    multipart.append('location', result.data.location)
    multipart.append('specs', JSON.stringify(specsObj))
    
    console.log('Appending', images.length, 'images to FormData')
    images.forEach((file) => {
      console.log('Appending image:', file.name)
      multipart.append('images', file)
    })

    const response = await createListing(multipart)
    console.log('Listing created successfully:', response)
    addToast('success', 'Listing created successfully!')
    navigate('/owner/listings')
  } catch (error) {
    console.error('Error creating listing:', error)
    addToast('error', 'Failed to create listing')
  } finally {
    setLoading(false)
  }
}

  const conditionOptions = [
    { value: 'new', label: 'New' },
    { value: 'like-new', label: 'Like New' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' },
  ]

  const catOptions = mockListingsCategories.map((c) => ({ value: c, label: c }))

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">List Your Equipment</h1>
        <p className="mt-1 text-sm text-gray-500">
          Fill in the details to start earning from your equipment
        </p>
      </div>

      {/* Steps Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((label, i) => (
            <div key={label} className="flex items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                  i <= step
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`ml-2 hidden text-sm font-medium sm:inline ${
                  i <= step ? 'text-indigo-600' : 'text-gray-500'
                }`}
              >
                {label}
              </span>
              {i < steps.length - 1 && (
                <div
                  className={`mx-4 h-0.5 w-12 sm:w-20 ${
                    i < step ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          {/* Step 1: Basic Info */}
          <div className={step !== 0 ? 'hidden' : ''}>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>
              <Input
                label="Title"
                name="title"
                placeholder="e.g., Professional DSLR Camera Kit"
                error={errors.title}
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={4}
                  placeholder="Describe your equipment in detail..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Category"
                  name="category"
                  options={catOptions}
                  placeholder="Select category"
                  error={errors.category}
                />
                <Select
                  label="Condition"
                  name="condition"
                  options={conditionOptions}
                  placeholder="Select condition"
                  error={errors.condition}
                />
              </div>
              <Input
                label="Location"
                name="location"
                placeholder="e.g., New York, NY"
                error={errors.location}
              />
            </div>
          </div>

          {/* Step 2: Specs */}
          <div className={step !== 1 ? 'hidden' : ''}>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Details & Specifications
              </h2>
              <p className="text-sm text-gray-500">
                Add relevant specs like brand, model, size, etc.
              </p>
              {specs.map((spec, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Input
                      name={`spec-key-${i}`}
                      placeholder="Spec name (e.g., Brand)"
                      value={spec.key}
                      onChange={(e) => updateSpec(i, 'key', e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      name={`spec-value-${i}`}
                      placeholder="Value (e.g., Canon)"
                      value={spec.value}
                      onChange={(e) => updateSpec(i, 'value', e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSpec(i)}
                    className="mt-6 rounded p-1 text-gray-400 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addSpec}>
                + Add Spec
              </Button>
            </div>
          </div>

          {/* Step 3: Pricing */}
          <div className={step !== 2 ? 'hidden' : ''}>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Pricing</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Daily Rate ($)"
                  name="dailyRate"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="85"
                  error={errors.dailyRate}
                />
                <Input
                  label="Weekly Rate ($) - Optional"
                  name="weeklyRate"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="450"
                  error={errors.weeklyRate}
                />
              </div>
              <Input
                label="Security Deposit ($)"
                name="securityDeposit"
                type="number"
                min="0"
                step="0.01"
                placeholder="500"
                error={errors.securityDeposit}
              />
            </div>
          </div>

       {/* Step 4: Images */}
<div className={step !== 3 ? 'hidden' : ''}>
  <div className="space-y-4">
    <h2 className="text-lg font-semibold text-gray-900">Images</h2>
    <p className="text-sm text-gray-500">
      Upload up to 10 images. First image will be the cover.
    </p>

    {/* Add this error display */}
    {errors.images && (
      <div className="rounded-lg bg-red-50 border border-red-200 p-3">
        <p className="text-sm text-red-600">{errors.images}</p>
      </div>
    )}

    <div
      {...getRootProps()}
      className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
        isDragActive
          ? 'border-indigo-500 bg-indigo-50'
          : 'border-gray-300 hover:border-indigo-400'
      }`}
    >
      <input {...getInputProps()} />
      <ImagePlus className="mx-auto h-10 w-10 text-gray-400" />
      <p className="mt-2 text-sm font-medium text-gray-600">
        {isDragActive
          ? 'Drop images here...'
          : 'Drag & drop images here, or click to select'}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        PNG, JPG or WebP up to 5MB each
      </p>
    </div>

    {imagePreviews.length > 0 && (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {imagePreviews.map((preview, i) => (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100">
            <img
              src={preview}
              alt={`Upload ${i + 1}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => removeImage(i)}
              className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
            {i === 0 && (
              <span className="absolute bottom-1 left-1 rounded bg-indigo-600 px-1.5 py-0.5 text-xs text-white">
                Cover
              </span>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
</div>
        </Card>

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={step === 0 ? () => navigate(-1) : handleBack}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>

          {step < steps.length - 1 ? (
            <Button type="button" onClick={handleNext}>
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" loading={loading}>
              <Upload className="mr-1 h-4 w-4" />
              Publish Listing
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
