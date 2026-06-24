declare namespace NodeJS {
  interface ProcessEnv {
    PORT?: string
    MONGODB_URI?: string
    JWT_SECRET?: string
    JWT_EXPIRE?: string
    CLOUDINARY_CLOUD_NAME?: string
    CLOUDINARY_API_KEY?: string
    CLOUDINARY_API_SECRET?: string
    STRIPE_SECRET_KEY?: string
    STRIPE_WEBHOOK_SECRET?: string
    SMTP_HOST?: string
    SMTP_PORT?: string
    SMTP_USER?: string
    SMTP_PASS?: string
    FRONTEND_URL?: string
    MPESA_CONSUMER_KEY?: string
    MPESA_CONSUMER_SECRET?: string
    MPESA_SHORTCODE?: string
    MPESA_PASSKEY?: string
    MPESA_CALLBACK_URL?: string
    MPESA_ENVIRONMENT?: string
  }
}
