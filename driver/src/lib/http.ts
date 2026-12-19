import { apiEnvelopeSchema } from '../schemas'

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  const json: unknown = await response.json()
  const envelope = apiEnvelopeSchema.parse(json)
  if (!response.ok || envelope.error) {
    throw new Error(envelope.error?.message ?? 'Request failed')
  }
  return envelope.data as T
}
