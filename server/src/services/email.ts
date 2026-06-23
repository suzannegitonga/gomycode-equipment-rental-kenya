import nodemailer from 'nodemailer'

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('SMTP not configured; emails will not be sent')
    return null
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  })
}

export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string,
): Promise<void> {
  const transporter = createTransporter()
  if (!transporter) return

  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173'
  const verificationUrl = `${frontendUrl}/verify-email?token=${token}`

  await transporter.sendMail({
    from: `"EquipRent" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Verify your email address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h1 style="color: #4f46e5;">Welcome to EquipRent!</h1>
        <p>Hi ${name},</p>
        <p>Please verify your email address by clicking the button below:</p>
        <a href="${verificationUrl}"
           style="display: inline-block; background: #4f46e5; color: white; padding: 12px 24px;
                  border-radius: 8px; text-decoration: none; margin: 16px 0;">
          Verify Email
        </a>
        <p>If the button doesn't work, copy this link:</p>
        <p style="color: #6b7280; font-size: 12px;">${verificationUrl}</p>
        <p style="color: #9ca3af; font-size: 12px;">This link expires in 24 hours.</p>
      </div>
    `,
  })
}

export async function sendBookingEmail(
  email: string,
  name: string,
  subject: string,
  message: string,
): Promise<void> {
  const transporter = createTransporter()
  if (!transporter) return

  await transporter.sendMail({
    from: `"EquipRent" <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h1 style="color: #4f46e5;">EquipRent</h1>
        <p>Hi ${name},</p>
        <p>${message}</p>
      </div>
    `,
  })
}
