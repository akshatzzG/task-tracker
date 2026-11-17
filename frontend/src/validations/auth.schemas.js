import { z } from 'zod'

const email = z.string().trim().email('Enter a valid email address').max(254)
const password = z.string()
  .min(12, 'Use at least 12 characters')
  .max(128, 'Use no more than 128 characters')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[0-9]/, 'Include a number')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(128),
})

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email,
  password,
})