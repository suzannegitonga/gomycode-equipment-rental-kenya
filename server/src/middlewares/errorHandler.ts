import { type Request, type Response, type NextFunction } from 'express'
import ApiError from '../utils/ApiError.js'

export default function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      statusCode: err.statusCode,
    })
    return
  }

  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: err.message,
      statusCode: 400,
    })
    return
  }

  if (err.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: 'Invalid resource ID',
      statusCode: 400,
    })
    return
  }

  if ((err as any).code === 11000) {
    res.status(409).json({
      success: false,
      message: 'Duplicate field value',
      statusCode: 409,
    })
    return
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    statusCode: 500,
  })
}
