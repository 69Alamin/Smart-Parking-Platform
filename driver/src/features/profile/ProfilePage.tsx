import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'

interface Account {
  user: { fullName: string; email: string; phone: string; isVerified: boolean }
  vehicle: { registration: string; model: string; color: string }
  preferences: Record<string, boolean>
}

export function ProfilePage() {
  const client = useQueryClient()
  const [saved, setSaved] = useState(false)
  const query = useQuery({ queryKey: ['account'], queryFn: () => http<Account>('/api/v1/me') })
  const update = useMutation({
    mutationFn: (details: { user: Pick<Account['user'], 'fullName' | 'email' | 'phone'>; vehicle: Account['vehicle'] }) =>
      http<Account>('/api/v1/me', { method: 'PATCH', body: JSON.stringify(details) }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['account'] })
      setSaved(true)
      toast.success('Profile and vehicle details saved in this browser.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    update.mutate({
      user: {
        fullName: String(form.get('fullName')).trim(),
        email: String(form.get('email')).trim(),
        phone: String(form.get('phone')).trim(),
      },
      vehicle: {
        registration: String(form.get('registration')).trim(),
        model: String(form.get('model')).trim(),
        color: String(form.get('color')).trim(),
      },
    })
  }

  return (
    <>
      <PageHeader eyebrow="ACCOUNT" title="My Profile" subtitle="Update your contact details and the vehicle used for reservations." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load your profile</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? <form className="content-card demo-form profile-form" onSubmit={submit}>
        <div><h2>Driver details</h2><p>{query.data.user.isVerified ? 'Verified driver' : 'Approval pending'}</p></div>
        <label>Full name<input name="fullName" defaultValue={query.data.user.fullName} required /></label>
        <label>Email address<input name="email" type="email" defaultValue={query.data.user.email} required /></label>
        <label>Mobile number<input name="phone" type="tel" defaultValue={query.data.user.phone} required /></label>
        <h2>Default vehicle</h2>
        <label>Registration number<input name="registration" defaultValue={query.data.vehicle.registration} required /></label>
        <label>Make and model<input name="model" defaultValue={query.data.vehicle.model} required /></label>
        <label>Vehicle color<input name="color" defaultValue={query.data.vehicle.color} required /></label>
        {saved ? <p className="inline-success">Changes saved. Your next reservation will use these details.</p> : null}
        <button className="primary-button" type="submit" disabled={update.isPending}>{update.isPending ? 'Saving…' : 'Save profile'}</button>
      </form> : null}
    </>
  )
}
