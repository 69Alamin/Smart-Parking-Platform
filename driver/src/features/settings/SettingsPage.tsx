import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'

interface Preferences {
  user: { fullName: string }
  vehicle: { registration: string }
  preferences: {
    bookingUpdates: boolean
    parkingReminders: boolean
    offers: boolean
    nearbySuggestions: boolean
  }
}

const items: Array<{ key: keyof Preferences['preferences']; title: string; detail: string }> = [
  { key: 'bookingUpdates', title: 'Booking updates', detail: 'Confirmation, cancellation, and reservation changes.' },
  { key: 'parkingReminders', title: 'Parking reminders', detail: 'Reminders before your reserved time starts or ends.' },
  { key: 'offers', title: 'Offers and promotions', detail: 'Occasional discounts from ParkFlow locations.' },
  { key: 'nearbySuggestions', title: 'Nearby parking suggestions', detail: 'Availability tips for locations near you.' },
]

export function SettingsPage() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['account'], queryFn: () => http<Preferences>('/api/v1/me') })
  const update = useMutation({
    mutationFn: (preferences: Preferences['preferences']) =>
      http<Preferences>('/api/v1/me', { method: 'PATCH', body: JSON.stringify({ preferences }) }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['account'] })
      toast.success('Notification preferences saved.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  function toggle(key: keyof Preferences['preferences']) {
    if (!query.data) return
    update.mutate({ ...query.data.preferences, [key]: !query.data.preferences[key] })
  }

  return (
    <>
      <PageHeader eyebrow="PREFERENCES" title="Settings" subtitle="Choose which reminders and updates are enabled for this demo account." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load preferences</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? <section className="content-card preferences-card">
        <div className="content-toolbar"><strong>Notifications</strong><span>Changes save locally</span></div>
        {items.map((item) => <div className="preference-row" key={item.key}><div><strong>{item.title}</strong><p>{item.detail}</p></div><button type="button" className={`preference-switch${query.data.preferences[item.key] ? ' enabled' : ''}`} role="switch" aria-checked={query.data.preferences[item.key]} aria-label={item.title} onClick={() => toggle(item.key)} disabled={update.isPending}><i /></button></div>)}
        <p className="demo-note">No messages or notifications are sent to external services in this frontend-only build.</p>
      </section> : null}
    </>
  )
}
