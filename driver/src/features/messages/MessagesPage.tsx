import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Location, Message } from '../../mocks/db'

export function MessagesPage() {
  const client = useQueryClient()
  const [text, setText] = useState('')
  const [locationName, setLocationName] = useState('Bashundhara City Parking')
  const messages = useQuery({ queryKey: ['messages'], queryFn: () => http<Message[]>('/api/v1/messages') })
  const locations = useQuery({ queryKey: ['locations'], queryFn: () => http<Location[]>('/api/v1/locations') })
  const send = useMutation({
    mutationFn: (message: { text: string; locationName: string }) =>
      http<Message>('/api/v1/messages', { method: 'POST', body: JSON.stringify(message) }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['messages'] })
      setText('')
      toast.success('Message sent to the parking manager.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = text.trim()
    if (!body) {
      toast.error('Write a message before sending.')
      return
    }
    send.mutate({ text: body, locationName })
  }

  return (
    <>
      <PageHeader eyebrow="COMMUNICATION" title="Messages" subtitle="Chat with the parking manager. Messages in this demo are saved locally." />
      <section className="chat-card">
        <header><span className="workspace-icon">M</span><div><strong>Parking manager</strong><small>{locationName} · Demo chat</small></div><span className="online-indicator">Online</span></header>
        <label className="chat-location">Choose location<select value={locationName} onChange={(event) => setLocationName(event.target.value)}>{locations.data?.map((location) => <option key={location.id}>{location.name}</option>)}</select></label>
        <div className="chat-messages" aria-live="polite">
          {messages.isLoading ? <p>Loading messages…</p> : null}
          {messages.isError ? <div className="error-state"><p>{messages.error.message}</p><button className="secondary-button" onClick={() => messages.refetch()}>Retry</button></div> : null}
          {messages.data?.filter((message) => message.locationName === locationName).map((message) => (
            <article key={message.id} className={`chat-message ${message.sender}`}>
              <p>{message.text}</p><small>{message.sender === 'driver' ? 'You' : 'Manager'} · {new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small>
            </article>
          ))}
          {messages.data?.every((message) => message.locationName !== locationName) ? <p className="chat-empty">No messages yet. Send a note to start the conversation.</p> : null}
        </div>
        <form className="chat-compose" onSubmit={submit}><input aria-label="Message" value={text} onChange={(event) => setText(event.target.value)} maxLength={500} placeholder="Write a message…" /><button className="primary-button" type="submit" disabled={send.isPending}><Send size={16} />{send.isPending ? 'Sending…' : 'Send'}</button></form>
        <p className="demo-note">This is a local-only chat simulation. No messages leave this browser.</p>
      </section>
    </>
  )
}
