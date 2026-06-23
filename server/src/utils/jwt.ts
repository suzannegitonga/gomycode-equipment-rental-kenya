import jwt from 'jsonwebtoken'
import type { Role } from '../types/index.js'

interface TokenPayload {
  id: string
  role: Role
}

export function generateToken(payload: TokenPayload): string {
  const secret = process.env.JWT_SECRET
  const expiresIn = process.env.JWT_EXPIRES_IN ?? '7d'

  if (!secret) {
    throw new Error('JWT_SECRET is not defined')
  }

  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions)
}
