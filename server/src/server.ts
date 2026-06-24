import cors from 'cors'
import express from 'express'
import { config } from 'dotenv'
import { dbConnect } from './db/db-connect.js'
import errorHandler from './middlewares/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import equipmentRoutes from './routes/equipment.js'
import bookingRoutes from './routes/bookings.js'
import paymentRoutes from './routes/payments.js'
import reviewRoutes from './routes/reviews.js'
import mpesaRoutes from './routes/mpesaRoutes.js'
import { stripeWebhook } from './controllers/paymentController.js'

config()

const app = express()
const port = Number(process.env.PORT ?? 5001)

const rawClientUrl = process.env.CLIENT_URL ?? 'http://localhost:5173'
const allowedOrigins = rawClientUrl.split(',').map((s) => s.trim()).filter(Boolean)

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true)
    } else {
      callback(null, false)
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Equipment Rental API is running',
  })
})

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    port,
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/equipment', equipmentRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/payments', mpesaRoutes)

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    statusCode: 404,
  })
})

app.use(errorHandler)

async function bootstrap() {
  await dbConnect()
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
  })
}

bootstrap().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`Failed to start server: ${message}`)
  process.exit(1)
})
