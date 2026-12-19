import { http, HttpResponse } from 'msw'
import { db, saveMockData, syncDemoPricing } from '../db'

const delay = () => new Promise((resolve) => setTimeout(resolve, 450))
const envelope = (data: unknown) => ({ data, error: null, meta: {} })

function getActiveLocations() {
  try {
    const managed = JSON.parse(localStorage.getItem('parkflow_admin_locations') || '[]') as Array<{ name: string; status: string }>
    return db.locations.filter((location) => !managed.some((item) => item.name === location.name && item.status === 'Maintenance'))
  } catch {
    console.error('Could not read the saved parking location statuses')
    return db.locations
  }
}

export const handlers = [
  http.post('/api/v1/auth/login', async ({ request }) => {
    await delay()
    const body = await request.json() as { email: string }
    if (body.email !== db.user.email) {
      return HttpResponse.json({ data: null, error: { message: 'Invalid email or password' }, meta: {} }, { status: 401 })
    }
    return HttpResponse.json(envelope({ user: db.user, token: 'mock-access-token' }))
  }),
  http.get('/api/v1/locations', async () => {
    await delay()
    syncDemoPricing()
    return HttpResponse.json(envelope(getActiveLocations()))
  }),
  http.get('/api/v1/reservations', async () => {
    await delay()
    return HttpResponse.json(envelope(db.reservations))
  }),
  http.get('/api/v1/reservations/counts', async () => {
    await delay()
    const counts = db.reservations.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = (acc[item.status] ?? 0) + 1
      return acc
    }, {})
    return HttpResponse.json(envelope(counts))
  }),
  http.post('/api/v1/reservations', async ({ request }) => {
    await delay()
    syncDemoPricing()
    const body = await request.json() as { locationId: string; startAt: string; endAt: string }
    const location = getActiveLocations().find((item) => item.id === body.locationId)
    if (!location) {
      return HttpResponse.json({ data: null, error: { message: 'This parking location is not available for reservations' } }, { status: 404 })
    }
    if (location.freeSpaces < 1) {
      return HttpResponse.json({ data: null, error: { message: 'No parking spaces are currently available at this location' } }, { status: 409 })
    }
    const start = new Date(body.startAt).getTime()
    const end = new Date(body.endAt).getTime()
    const conflict = db.reservations.some((reservation) =>
      reservation.locationId === body.locationId &&
      reservation.status !== 'Cancelled' &&
      start < new Date(reservation.endAt).getTime() &&
      end > new Date(reservation.startAt).getTime(),
    )
    if (conflict) {
      return HttpResponse.json({ data: null, error: { message: 'This time overlaps an existing booking' } }, { status: 409 })
    }
    const durationMinutes = Math.ceil((end - start) / 60000)
    const units = Math.ceil(durationMinutes / 30)
    let rate = location.hourlyRate
    try {
      const pricing = JSON.parse(localStorage.getItem('parkflow_admin_pricing') || '{}') as Record<string, { peak?: number; weekend?: number; surge?: boolean }>
      const rule = pricing[location.name]
      if (rule) {
        const startDate = new Date(body.startAt)
        const hour = startDate.getHours()
        if ((hour >= 8 && hour < 10) || (hour >= 17 && hour < 20)) rate *= rule.peak ?? 1
        if (startDate.getDay() === 5 || startDate.getDay() === 6) rate *= rule.weekend ?? 1
        const occupancy = 1 - location.freeSpaces / location.totalSpaces
        if (rule.surge && occupancy > 0.85) rate *= 1.2
      }
    } catch {
      return HttpResponse.json({ data: null, error: { message: 'Could not read the saved demo pricing rules' } }, { status: 500 })
    }
    const reservation = {
      id: `res-${Date.now()}`,
      bookingId: `PF-${String(Date.now()).slice(-9)}`,
      locationId: location.id,
      locationName: location.name,
      area: location.area,
      level: 'Basement 1',
      spaceCode: `B1-${20 + db.reservations.length}`,
      vehicleRegistration: db.vehicle.registration,
      startAt: body.startAt,
      endAt: body.endAt,
      status: 'Upcoming' as const,
      amount: Math.round(units * (rate / 2)),
      paymentMethod: 'Visa' as const,
      paymentLast4: '4587',
      durationMinutes,
    }
    db.reservations.unshift(reservation)
    location.freeSpaces = Math.max(0, location.freeSpaces - 1)
    saveMockData()
    return HttpResponse.json(envelope(reservation), { status: 201 })
  }),
  http.post('/api/v1/reservations/:id/cancel', async ({ params }) => {
    await delay()
    const reservation = db.reservations.find((item) => item.id === params.id)
    if (!reservation) {
      return HttpResponse.json({ data: null, error: { message: 'Reservation not found' } }, { status: 404 })
    }
    const hoursBefore = (new Date(reservation.startAt).getTime() - Date.now()) / 3600000
    if (reservation.status === 'Active' || hoursBefore < 1) {
      return HttpResponse.json({ data: null, error: { message: 'This reservation can no longer be cancelled free of charge' } }, { status: 400 })
    }
    reservation.status = 'Cancelled'
    reservation.cancelledAt = new Date().toISOString()
    const location = db.locations.find((item) => item.id === reservation.locationId)
    if (location) location.freeSpaces = Math.min(location.totalSpaces, location.freeSpaces + 1)
    saveMockData()
    return HttpResponse.json(envelope(reservation))
  }),
  http.post('/api/v1/reservations/:id/check-in', async ({ params, request }) => {
    await delay()
    const reservation = db.reservations.find((item) => item.id === params.id)
    const body = await request.json() as { otp: string }
    if (!reservation) {
      return HttpResponse.json({ data: null, error: { message: 'Reservation not found' } }, { status: 404 })
    }
    if (reservation.status !== 'Upcoming') {
      return HttpResponse.json({ data: null, error: { message: 'Only upcoming reservations can check in' } }, { status: 400 })
    }
    if (body.otp !== '482916') {
      return HttpResponse.json({ data: null, error: { message: 'That OTP is incorrect. Use the code shown in your reservation.' } }, { status: 400 })
    }
    reservation.status = 'Active'
    saveMockData()
    return HttpResponse.json(envelope(reservation))
  }),
  http.post('/api/v1/reservations/:id/check-out', async ({ params, request }) => {
    await delay()
    const reservation = db.reservations.find((item) => item.id === params.id)
    const body = await request.json() as { otp: string }
    if (!reservation) {
      return HttpResponse.json({ data: null, error: { message: 'Reservation not found' } }, { status: 404 })
    }
    if (reservation.status !== 'Active') {
      return HttpResponse.json({ data: null, error: { message: 'Check-in is required before checkout' } }, { status: 400 })
    }
    if (body.otp !== '482916') {
      return HttpResponse.json({ data: null, error: { message: 'That OTP is incorrect. Use the code shown in your reservation.' } }, { status: 400 })
    }
    reservation.status = 'Completed'
    reservation.endAt = new Date().toISOString()
    const location = db.locations.find((item) => item.id === reservation.locationId)
    if (location) location.freeSpaces = Math.min(location.totalSpaces, location.freeSpaces + 1)
    saveMockData()
    return HttpResponse.json(envelope(reservation))
  }),
  http.get('/api/v1/violations', async () => {
    await delay()
    return HttpResponse.json(envelope(db.violations))
  }),
  http.post('/api/v1/violations', async ({ request }) => {
    await delay()
    const body = await request.json() as { locationName: string; category: string; description: string }
    const violation = {
      id: `VIO-${String(Date.now()).slice(-6)}`,
      ...body,
      createdAt: new Date().toISOString(),
      status: 'Open' as const,
    }
    db.violations.unshift(violation)
    saveMockData()
    return HttpResponse.json(envelope(violation), { status: 201 })
  }),
  http.get('/api/v1/messages', async () => {
    await delay()
    return HttpResponse.json(envelope(db.messages))
  }),
  http.post('/api/v1/messages', async ({ request }) => {
    await delay()
    const body = await request.json() as { text: string; locationName: string }
    const message = {
      id: `msg-${Date.now()}`,
      sender: 'driver' as const,
      text: body.text,
      createdAt: new Date().toISOString(),
      locationName: body.locationName,
    }
    db.messages.push(message)
    saveMockData()
    return HttpResponse.json(envelope(message), { status: 201 })
  }),
  http.get('/api/v1/me', async () => {
    await delay()
    return HttpResponse.json(envelope({ user: db.user, vehicle: db.vehicle, preferences: db.preferences }))
  }),
  http.patch('/api/v1/me', async ({ request }) => {
    await delay()
    const body = await request.json() as {
      user?: Partial<typeof db.user>
      vehicle?: Partial<typeof db.vehicle>
      preferences?: Partial<typeof db.preferences>
    }
    if (body.user) Object.assign(db.user, body.user)
    if (body.vehicle) Object.assign(db.vehicle, body.vehicle)
    if (body.preferences) Object.assign(db.preferences, body.preferences)
    saveMockData()
    return HttpResponse.json(envelope({ user: db.user, vehicle: db.vehicle, preferences: db.preferences }))
  }),
] as const
