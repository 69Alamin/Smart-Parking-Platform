import { http, HttpResponse } from 'msw'
import { db } from '../db'

const delay = () => new Promise((resolve) => setTimeout(resolve, 450))
const envelope = (data: unknown) => ({ data, error: null, meta: {} })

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
    return HttpResponse.json(envelope(db.locations))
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
    const body = await request.json() as { locationId: string; startAt: string; endAt: string }
    const location = db.locations.find((item) => item.id === body.locationId)
    if (!location) {
      return HttpResponse.json({ data: null, error: { message: 'Location not found' } }, { status: 404 })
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
      amount: units * (location.hourlyRate / 2),
      paymentMethod: 'Visa' as const,
      paymentLast4: '4587',
      durationMinutes,
    }
    db.reservations.unshift(reservation)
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
    return HttpResponse.json(envelope(reservation))
  }),
  http.get('/api/v1/me', async () => {
    await delay()
    return HttpResponse.json(envelope({ user: db.user, vehicle: db.vehicle, preferences: db.preferences }))
  }),
  http.patch('/api/v1/me', async ({ request }) => {
    await delay()
    const body = await request.json() as Partial<typeof db.user>
    Object.assign(db.user, body)
    return HttpResponse.json(envelope({ user: db.user, vehicle: db.vehicle, preferences: db.preferences }))
  }),
] as const
