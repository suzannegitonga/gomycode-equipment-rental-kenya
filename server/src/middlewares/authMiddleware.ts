import { type Response, type NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import type { AuthRequest, Role } from '../types/index.js'

interface JwtPayload {
  id: string
  role: Role
}

export const protect = asyncHandler(async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized, no token provided')
  }

  const token = authHeader.split(' ')[1]
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new ApiError(500, 'JWT secret not configured')
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload
    req.user = { id: decoded.id, role: decoded.role }
    next()
  } catch {
    throw new ApiError(401, 'Not authorized, token is invalid')
  }
})

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, 'Not authorized for this action')
    }
    next()
  }
}
