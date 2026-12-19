import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Location, Violation } from '../../mocks/db'

const categories = [
  'Blocked entry or exit',
  'Unauthorized parking in an accessible space',
  'Vehicle damage or safety concern',
  'Reserved space unavailable',
  'Other parking issue',
]

export function ViolationsPage() {
  const client = useQueryClient()
  const [submitted, setSubmitted] = useState(false)
  const violations = useQuery({ queryKey: ['violations'], queryFn: () => http<Violation[]>('/api/v1/violations') })
  const locations = useQuery({ queryKey: ['locations'], queryFn: () => http<Location[]>('/api/v1/locations') })
  const create = useMutation({
    mutationFn: (details: { locationName: string; category: string; description: string }) =>
      http<Violation>('/api/v1/violations', { method: 'POST', body: JSON.stringify(details) }),
    onSuccess: async (item) => {
      await client.invalidateQueries({ queryKey: ['violations'] })
      setSubmitted(true)
      toast.success(`Report ${item.id} sent to ${item.locationName}.`)
    },
    onError: (error: Error) => toast.error(error.message),
  })

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const description = String(form.get('description') ?? '').trim()
    if (description.length < 10) {
      toast.error('Please describe the issue in at least 10 characters.')
      return
    }
    create.mutate({
      locationName: String(form.get('locationName')),
      category: String(form.get('category')),
      description,
    })
    event.currentTarget.reset()
  }

  return (
    <>
      <PageHeader eyebrow="SUPPORT" title="Report a Parking Issue" subtitle="Send an issue or violation to the parking location team and track its status." />
      <div className="portal-columns">
        <form className="content-card demo-form" onSubmit={submit}>
          <h2>New report</h2>
          <p>Reports are stored locally in this frontend demo.</p>
          <label>Parking location<select name="locationName" required defaultValue="">{locations.data?.map((location) => <option key={location.id} value={location.name}>{location.name}</option>)}</select></label>
          <label>Issue category<select name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>What happened?<textarea name="description" rows={5} minLength={10} maxLength={500} placeholder="Include the space number and any useful details." required /></label>
          {submitted ? <p className="inline-success">Report submitted. You can follow updates in the report list.</p> : null}
          <button className="primary-button" type="submit" disabled={create.isPending || locations.isLoading}>{create.isPending ? 'Sending report…' : 'Submit report'}</button>
        </form>
        <section className="content-card">
          <div className="content-toolbar"><strong>Your reports</strong><span>Track progress</span></div>
          {violations.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
          {violations.isError ? <div className="error-state"><h2>Could not load reports</h2><p>{violations.error.message}</p><button className="secondary-button" onClick={() => violations.refetch()}>Retry</button></div> : null}
          {violations.data?.length ? <div className="issue-list">{violations.data.map((item) => (
            <article key={item.id}>
              <div><strong>{item.category}</strong><span>{item.locationName} · {new Date(item.createdAt).toLocaleString()}</span><p>{item.description}</p><small>Reference {item.id}</small></div>
              <span className={`status ${item.status.toLowerCase().replace(' ', '-')}`}>{item.status}</span>
            </article>
          ))}</div> : violations.data ? <div className="empty-state"><h2>No reports yet</h2><p>Submitted reports will appear here with their reference number.</p></div> : null}
        </section>
      </div>
    </>
  )
}
