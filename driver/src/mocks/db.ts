import { addHours, setHours, setMinutes, subDays, subMonths } from 'date-fns'

export type ReservationStatus = 'Upcoming' | 'Active' | 'Completed' | 'Cancelled'

export interface Reservation {
  id: string
  bookingId: string
  locationId: string
  locationName: string
  area: string
  level: string
  spaceCode: string
  vehicleRegistration: string
  startAt: string
  endAt: string
  status: ReservationStatus
  amount: number
  paymentMethod: 'Visa' | 'bKash' | null
  paymentLast4: string | null
  durationMinutes: number
  cancelledAt?: string
}

export interface Location {
  id: string
  name: string
  area: string
  address: string
  hourlyRate: number
  freeSpaces: number
  totalSpaces: number
  distanceKm: number
  features: string[]
  imageUrl: string
  lat: number
  lng: number
}

export interface Violation {
  id: string
  locationName: string
  category: string
  description: string
  createdAt: string
  status: 'Open' | 'Under review' | 'Resolved'
}

export interface Message {
  id: string
  sender: 'driver' | 'manager'
  text: string
  createdAt: string
  locationName: string
}

export const now = new Date()

const todayAt = (hour: number, minute = 0) => {
  const date = setMinutes(setHours(new Date(now), hour), minute)
  return date.toISOString()
}

export const db = {
  user: {
    id: 'user-farhan',
    fullName: 'Farhan Ahmed',
    email: 'farhan.ahmed@example.com',
    phone: '+880 1712-345678',
    avatarUrl: null,
    driverSince: '2024-02-01',
    isVerified: true,
  },
  vehicle: {
    registration: 'Dhaka Metro GA 21-4587',
    model: 'Toyota Axio',
    color: 'Pearl White',
    type: 'Sedan' as const,
    isDefault: true,
  },
  preferences: {
    bookingUpdates: true,
    parkingReminders: true,
    offers: false,
    nearbySuggestions: true,
  },
  locations: [
    {
      id: 'loc-bashundhara',
      name: 'Bashundhara City Parking',
      area: 'Panthapath',
      address: '13 Panthapath, Dhaka',
      hourlyRate: 80,
      freeSpaces: 24,
      totalSpaces: 36,
      distanceKm: 1.2,
      features: ['Covered parking', 'CCTV secured', 'EV charging', 'OTP access'],
      imageUrl: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=900&q=80',
      lat: 23.7508,
      lng: 90.3888,
    },
    {
      id: 'loc-jamuna',
      name: 'Jamuna Future Park',
      area: 'Bashundhara R/A',
      address: 'Kuril, Bashundhara',
      hourlyRate: 100,
      freeSpaces: 41,
      totalSpaces: 62,
      distanceKm: 2.8,
      features: ['Covered parking', 'CCTV secured', 'EV charging'],
      imageUrl: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=900&q=80',
      lat: 23.8203,
      lng: 90.4277,
    },
    {
      id: 'loc-gulshan',
      name: 'Gulshan Avenue Parking',
      area: 'Gulshan 2',
      address: 'Gulshan Avenue, Dhaka',
      hourlyRate: 120,
      freeSpaces: 8,
      totalSpaces: 28,
      distanceKm: 4.1,
      features: ['Covered parking', 'CCTV secured', 'OTP access'],
      imageUrl: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80',
      lat: 23.7925,
      lng: 90.4149,
    },
    {
      id: 'loc-dhanmondi',
      name: 'Dhanmondi Lake Parking',
      area: 'Dhanmondi',
      address: 'Road 27, Dhanmondi',
      hourlyRate: 80,
      freeSpaces: 17,
      totalSpaces: 24,
      distanceKm: 4.7,
      features: ['CCTV secured', 'OTP access'],
      imageUrl: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=900&q=80',
      lat: 23.7464,
      lng: 90.3763,
    },
  ] as Location[],
  reservations: [] as Reservation[],
  violations: [] as Violation[],
  messages: [
    { id: 'msg-1', sender: 'manager', text: 'Hello! Let us know if you need help with your booking.', createdAt: new Date().toISOString(), locationName: 'Bashundhara City Parking' },
  ] as Message[],
}

const locations = db.locations

db.reservations = [
  {
    id: 'res-today',
    bookingId: 'PF-260619-024',
    locationId: locations[0].id,
    locationName: locations[0].name,
    area: locations[0].area,
    level: 'Basement 2',
    spaceCode: 'B2-18',
    vehicleRegistration: db.vehicle.registration,
    startAt: todayAt(10, 30),
    endAt: todayAt(13, 30),
    status: 'Upcoming',
    amount: 240,
    paymentMethod: 'Visa',
    paymentLast4: '4587',
    durationMinutes: 180,
  },
  {
    id: 'res-upcoming',
    bookingId: 'PF-260619-031',
    locationId: locations[1].id,
    locationName: locations[1].name,
    area: locations[1].area,
    level: 'Level C',
    spaceCode: 'C3-21',
    vehicleRegistration: db.vehicle.registration,
    startAt: todayAt(18, 30),
    endAt: todayAt(21, 30),
    status: 'Upcoming',
    amount: 300,
    paymentMethod: 'bKash',
    paymentLast4: '8801',
    durationMinutes: 180,
  },
  {
    id: 'res-active',
    bookingId: 'PF-260619-012',
    locationId: locations[2].id,
    locationName: locations[2].name,
    area: locations[2].area,
    level: 'Ground Floor',
    spaceCode: 'G-08',
    vehicleRegistration: db.vehicle.registration,
    startAt: todayAt(9),
    endAt: todayAt(15),
    status: 'Active',
    amount: 720,
    paymentMethod: 'Visa',
    paymentLast4: '4587',
    durationMinutes: 360,
  },
]

const completedTemplates = [
  ['PF-260518-108', 0, 80, 120],
  ['PF-260425-091', 1, 100, 180],
  ['PF-260319-077', 2, 120, 90],
  ['PF-260205-064', 3, 80, 240],
  ['PF-260128-053', 0, 80, 150],
  ['PF-251218-047', 1, 100, 120],
  ['PF-251104-039', 2, 120, 210],
] as const

completedTemplates.forEach(([bookingId, locationIndex, rate, durationMinutes], index) => {
  const location = locations[locationIndex]
  const start = subMonths(now, index + 1)
  db.reservations.push({
    id: `res-completed-${index}`,
    bookingId,
    locationId: location.id,
    locationName: location.name,
    area: location.area,
    level: 'Basement 1',
    spaceCode: `B1-${20 + index}`,
    vehicleRegistration: db.vehicle.registration,
    startAt: start.toISOString(),
    endAt: addHours(start, durationMinutes / 60).toISOString(),
    status: 'Completed',
    amount: Math.ceil(durationMinutes / 30) / 2 * rate,
    paymentMethod: index % 2 ? 'bKash' : 'Visa',
    paymentLast4: index % 2 ? '8801' : '4587',
    durationMinutes,
  })
})

for (let index = 0; index < 14; index += 1) {
  const location = locations[index % locations.length]
  const start = subDays(now, 12 + index * 9)
  const durationMinutes = 60 + (index % 4) * 30
  db.reservations.push({
    id: `res-completed-extra-${index}`,
    bookingId: `PF-${260100 - index * 17}-${String(20 + index).padStart(3, '0')}`,
    locationId: location.id,
    locationName: location.name,
    area: location.area,
    level: index % 2 ? 'Level 2' : 'Basement 1',
    spaceCode: `${index % 2 ? 'L2' : 'B1'}-${10 + index}`,
    vehicleRegistration: db.vehicle.registration,
    startAt: start.toISOString(),
    endAt: addHours(start, durationMinutes / 60).toISOString(),
    status: 'Completed',
    amount: Math.ceil(durationMinutes / 30) * (location.hourlyRate / 2),
    paymentMethod: index % 3 ? 'Visa' : 'bKash',
    paymentLast4: index % 3 ? '4587' : '8801',
    durationMinutes,
  })
}

db.reservations.slice(-2).forEach((reservation, index) => {
  reservation.status = 'Cancelled'
  reservation.cancelledAt = subDays(now, index + 1).toISOString()
})

export function saveMockData() {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem('parkflow_demo_reservations', JSON.stringify(db.reservations))
  localStorage.setItem('parkflow_demo_locations', JSON.stringify(db.locations))
  localStorage.setItem('parkflow_demo_violations', JSON.stringify(db.violations))
  localStorage.setItem('parkflow_demo_messages', JSON.stringify(db.messages))
  localStorage.setItem('parkflow_demo_account', JSON.stringify({
    user: db.user,
    vehicle: db.vehicle,
    preferences: db.preferences,
  }))
}

export function syncDemoPricing() {
  if (typeof localStorage === 'undefined') return
  try {
    const pricing = JSON.parse(localStorage.getItem('parkflow_admin_pricing') || '{}') as Record<string, { base?: number }>
    db.locations.forEach((location) => {
      const base = pricing[location.name]?.base
      if (Number.isFinite(base)) location.hourlyRate = base
    })
  } catch {
    console.error('Could not read the saved demo pricing rules')
  }
}

if (typeof localStorage !== 'undefined') {
  try {
    const savedReservations = localStorage.getItem('parkflow_demo_reservations')
    const savedLocations = localStorage.getItem('parkflow_demo_locations')
    const savedViolations = localStorage.getItem('parkflow_demo_violations')
    const savedMessages = localStorage.getItem('parkflow_demo_messages')
    const savedAccount = localStorage.getItem('parkflow_demo_account')
    if (savedReservations) {
      const parsed: unknown = JSON.parse(savedReservations)
      if (Array.isArray(parsed)) db.reservations = parsed as Reservation[]
    }
    if (savedLocations) {
      const parsed: unknown = JSON.parse(savedLocations)
      if (Array.isArray(parsed)) db.locations = parsed as Location[]
    }
    if (savedViolations) {
      const parsed: unknown = JSON.parse(savedViolations)
      if (Array.isArray(parsed)) db.violations = parsed as Violation[]
    }
    if (savedMessages) {
      const parsed: unknown = JSON.parse(savedMessages)
      if (Array.isArray(parsed)) db.messages = parsed as Message[]
    }
    if (savedAccount) {
      const parsed = JSON.parse(savedAccount) as Partial<typeof db>
      if (parsed.user) Object.assign(db.user, parsed.user)
      if (parsed.vehicle) Object.assign(db.vehicle, parsed.vehicle)
      if (parsed.preferences) Object.assign(db.preferences, parsed.preferences)
    }
  } catch {
    localStorage.removeItem('parkflow_demo_reservations')
    localStorage.removeItem('parkflow_demo_locations')
    localStorage.removeItem('parkflow_demo_violations')
    localStorage.removeItem('parkflow_demo_messages')
    localStorage.removeItem('parkflow_demo_account')
  }
}

syncDemoPricing()
