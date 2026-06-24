import { type Response } from 'express'
import cloudinary from '../config/cloudinary.js'
import Equipment from '../models/Equipment.js'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import type { AuthRequest } from '../types/index.js'

export const getEquipment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    search,
    category,
    condition,
    priceMin,
    priceMax,
    sortBy,
    page = '1',
    limit = '12',
  } = req.query as Record<string, string>

  const filter: Record<string, unknown> = {}

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ]
  }

  if (category) filter.category = category
  if (condition) filter.condition = condition
  if (priceMin || priceMax) {
    filter.dailyRate = {}
    if (priceMin) {
      ;(filter.dailyRate as Record<string, number>).$gte = Number(priceMin)
    }
    if (priceMax) {
      ;(filter.dailyRate as Record<string, number>).$lte = Number(priceMax)
    }
  }

  let sort: Record<string, 1 | -1> = { createdAt: -1 }
  switch (sortBy) {
    case 'price-asc':
      sort = { dailyRate: 1 }
      break
    case 'price-desc':
      sort = { dailyRate: -1 }
      break
    case 'rating':
      sort = { averageRating: -1 }
      break
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12))
  const skip = (pageNum - 1) * limitNum

  const [items, total] = await Promise.all([
    Equipment.find(filter)
      .populate('owner', 'name email profilePic phone')
      .sort(sort)
      .skip(skip)
      .limit(limitNum),
    Equipment.countDocuments(filter),
  ])

  res.json({
    success: true,
    data: items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
    statusCode: 200,
  })
})

export const getEquipmentById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const equipment = await Equipment.findById(req.params.id)
    .populate('owner', 'name email profilePic phone')

  if (!equipment) {
    throw new ApiError(404, 'Equipment not found')
  }

  res.json({
    success: true,
    data: equipment,
    statusCode: 200,
  })
})

export const createEquipment = async (req: AuthRequest, res: Response) => {
  try {
    console.log('=== CREATE EQUIPMENT REQUEST RECEIVED ===')
    console.log('Request body:', JSON.stringify(req.body, null, 2))
    console.log('Files in req.files:', JSON.stringify(
      (req.files as Express.Multer.File[] | undefined)?.map((f) => ({
        originalname: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
      })),
      null, 2,
    ))
    console.log('Request user:', req.user)

    const { title, description, category, condition, dailyRate, weeklyRate, securityDeposit, location, specs: rawSpecs } = req.body

    if (!title || !description || !category || !condition || !dailyRate || securityDeposit === undefined || !location) {
      console.error('Validation failed - missing required fields')
      res.status(400).json({ success: false, message: 'Please provide all required fields' })
      return
    }

    const conditionValues = ['new', 'like-new', 'good', 'fair', 'poor']
    if (!conditionValues.includes(condition)) {
      console.error('Validation failed - invalid condition:', condition)
      res.status(400).json({ success: false, message: 'Invalid condition value' })
      return
    }

    if (dailyRate < 0) {
      console.error('Validation failed - negative dailyRate:', dailyRate)
      res.status(400).json({ success: false, message: 'Daily rate cannot be negative' })
      return
    }

    if (securityDeposit < 0) {
      console.error('Validation failed - negative securityDeposit:', securityDeposit)
      res.status(400).json({ success: false, message: 'Security deposit cannot be negative' })
      return
    }

    if (title.length < 5 || title.length > 100) {
      console.error('Validation failed - title length:', title.length)
      res.status(400).json({ success: false, message: 'Title must be between 5 and 100 characters' })
      return
    }

    if (description.length < 20) {
      console.error('Validation failed - description length:', description.length)
      res.status(400).json({ success: false, message: 'Description must be at least 20 characters' })
      return
    }

    let specs = rawSpecs
    if (typeof rawSpecs === 'string') {
      try { specs = JSON.parse(rawSpecs) } catch { specs = {} }
    }

    let images: string[] = []
    const files = req.files as Express.Multer.File[] | undefined
    if (files && files.length > 0) {
      console.log(`Starting Cloudinary upload for ${files.length} files...`)
      console.log('Cloudinary config check:', {
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME ? '✓' : '✗',
        api_key: process.env.CLOUDINARY_API_KEY ? '✓' : '✗',
        api_secret: process.env.CLOUDINARY_API_SECRET ? '✓' : '✗',
      })
      const uploadPromises = files.map((file, idx) => {
        console.log(`Uploading file ${idx + 1}/${files.length}: ${file.originalname}`)
        return new Promise<string>((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'equipment', resource_type: 'image', transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }] },
            (error, result) => {
              if (error) {
                console.error('Cloudinary upload error:', error)
                reject(new Error('Image upload failed: ' + error.message))
              } else {
                console.log('Cloudinary upload result:', result?.secure_url)
                resolve(result!.secure_url)
              }
            },
          )
          stream.end(file.buffer)
        })
      })
      images = await Promise.all(uploadPromises)
      console.log('Cloudinary upload complete. Images:', images)
    } else {
      console.log('No files to upload')
    }

    console.log('Saving equipment to database...')
    const equipment = await Equipment.create({
      title,
      description,
      category,
      condition,
      dailyRate,
      weeklyRate: weeklyRate || undefined,
      securityDeposit,
      location,
      specs,
      images,
      owner: req.user!.id,
    })

    console.log('Equipment created:', equipment._id)
    const populated = await equipment.populate('owner', 'name email profilePic phone')
    console.log('Equipment populated, sending response')

    res.status(201).json({
      success: true,
      data: populated,
      statusCode: 201,
    })
  } catch (error: any) {
    console.error('Error creating listing:', error)
    console.error('Error stack:', error.stack)
    res.status(500).json({
      success: false,
      message: error.message,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    })
  }
}

export const updateEquipment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const equipment = await Equipment.findById(req.params.id)

  if (!equipment) {
    throw new ApiError(404, 'Equipment not found')
  }

  if (equipment.owner.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to update this equipment')
  }

  const allowedFields = [
    'title', 'description', 'category', 'condition',
    'dailyRate', 'weeklyRate', 'securityDeposit', 'location', 'specs', 'isAvailable',
  ]

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      ;(equipment as unknown as Record<string, unknown>)[field] = req.body[field]
    }
  }

  await equipment.save()

  const populated = await equipment.populate('owner', 'name email profilePic phone')

  res.json({
    success: true,
    data: populated,
    statusCode: 200,
  })
})

export const deleteEquipment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const equipment = await Equipment.findById(req.params.id)

  if (!equipment) {
    throw new ApiError(404, 'Equipment not found')
  }

  const isOwner = equipment.owner.toString() === req.user!.id
  const isAdmin = req.user!.role === 'admin'

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Not authorized to delete this equipment')
  }

  if (equipment.images.length > 0) {
    const publicIds = equipment.images
      .map((url) => {
        const parts = url.split('/')
        const file = parts[parts.length - 1]
        return file?.split('.')[0]
      })
      .filter(Boolean)

    for (const publicId of publicIds) {
      if (publicId) {
        await cloudinary.uploader.destroy(`equipment/${publicId}`).catch(() => {})
      }
    }
  }

  await equipment.deleteOne()

  res.json({
    success: true,
    message: 'Equipment deleted successfully',
    statusCode: 200,
  })
})

export const getMyListings = asyncHandler(async (req: AuthRequest, res: Response) => {
  console.log('=== GET MY LISTINGS ===')
  console.log('User:', req.user?.id)

  const listings = await Equipment.find({ owner: req.user!.id })
    .populate('owner', 'name email profilePic phone')
    .sort({ createdAt: -1 })

  console.log('My listings found:', listings.length)

  res.json({
    success: true,
    data: listings,
    statusCode: 200,
  })
})

export const uploadImages = asyncHandler(async (req: AuthRequest, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined

  if (!files || files.length === 0) {
    throw new ApiError(400, 'No files uploaded')
  }

  if (files.length > 10) {
    throw new ApiError(400, 'Cannot upload more than 10 images at once')
  }

  const uploadPromises = files.map((file) => {
    return new Promise<string>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'equipment',
          resource_type: 'image',
          transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }],
        },
        (error, result) => {
          if (error) reject(new ApiError(500, 'Image upload failed'))
          else resolve(result!.secure_url)
        },
      )
      stream.end(file.buffer)
    })
  })

  const urls = await Promise.all(uploadPromises)

  res.json({
    success: true,
    data: { urls },
    statusCode: 200,
  })
})
