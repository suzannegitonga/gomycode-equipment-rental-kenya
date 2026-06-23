declare namespace NodeJS {
  interface ProcessEnv {
    PORT?: string
    MONGODB_URI?: string
    JWT_SECRET?: string
    JWT_EXPIRES_IN?: string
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
  }
}
