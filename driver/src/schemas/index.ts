import { z } from 'zod'

export const apiEnvelopeSchema = z.object({
  data: z.unknown(),
  error: z.object({ message: z.string(), code: z.string().optional() }).nullable(),
  meta: z.record(z.string(), z.unknown()).optional(),
})

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
})

export const userSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.email(),
  phone: z.string(),
  avatarUrl: z.string().nullable(),
  driverSince: z.string(),
  isVerified: z.boolean(),
})

export const vehicleSchema = z.object({
  registration: z.string(),
  model: z.string(),
  color: z.string(),
  type: z.enum(['Sedan', 'SUV', 'Hatchback', 'Motorcycle', 'Microbus']),
  isDefault: z.boolean(),
})

export const parkingLocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  area: z.string(),
  address: z.string(),
  hourlyRate: z.number().int().positive(),
  freeSpaces: z.number().int().nonnegative(),
  totalSpaces: z.number().int().nonnegative(),
  distanceKm: z.number().nonnegative(),
  features: z.array(z.string()),
  imageUrl: z.string(),
  lat: z.number(),
  lng: z.number(),
})

export const reservationSchema = z.object({
  id: z.string(),
  bookingId: z.string(),
  locationId: z.string(),
  locationName: z.string(),
  area: z.string(),
  level: z.string(),
  spaceCode: z.string(),
  vehicleRegistration: z.string(),
  startAt: z.string(),
  endAt: z.string(),
  status: z.enum(['Upcoming', 'Active', 'Completed', 'Cancelled']),
  amount: z.number().int().nonnegative(),
  paymentMethod: z.string().nullable(),
  paymentLast4: z.string().nullable(),
  durationMinutes: z.number().int().nonnegative(),
})

export const violationReportSchema = z.object({
  id: z.string(),
  reportId: z.string(),
  reservationId: z.string().nullable(),
  category: z.enum([
    'Blocked parking space',
    'Blocked accessible bay',
    'Payment terminal issue',
    'Unsafe parking',
    'Other',
  ]),
  description: z.string(),
  photoUrl: z.string().nullable(),
  status: z.enum(['Open', 'In review', 'Resolved']),
  createdAt: z.string(),
})

export const conversationSchema = z.object({
  id: z.string(),
  name: z.string(),
  initials: z.string(),
  isSupport: z.boolean(),
  lastMessage: z.string(),
  lastAt: z.string(),
  unreadCount: z.number().int().nonnegative(),
})

export const messageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  sender: z.enum(['driver', 'manager']),
  body: z.string(),
  createdAt: z.string(),
  readAt: z.string().nullable(),
})

export const paymentSchema = z.object({
  id: z.string(),
  transactionId: z.string(),
  reservationId: z.string(),
  locationName: z.string(),
  paidAt: z.string(),
  method: z.enum(['Visa', 'bKash', 'CARD']),
  last4: z.string().nullable(),
  amount: z.number().int().nonnegative(),
  status: z.enum(['Paid', 'Pending', 'Failed', 'Refunded']),
})
