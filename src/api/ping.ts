export type PingPayload = {
  uuid: string
  battery_percent: number
}

export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type LaravelValidationError = {
  errors?: Record<string, string[]>
}

const DEFAULT_API_URL = 'http://localhost:8000'

function apiUrl(path: string): string {
  const base = import.meta.env.VITE_API_URL || DEFAULT_API_URL
  return `${base.replace(/\/+$/, '')}${path}`
}

async function firstValidationMessage(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as LaravelValidationError
    const first = Object.values(body.errors ?? {})[0]
    return first?.[0] ?? null
  } catch {
    return null
  }
}

export async function sendPing(payload: PingPayload): Promise<void> {
  let response: Response
  try {
    response = await fetch(apiUrl('/api/ping'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new ApiError('Network error, is the API running?', null)
  }

  if (response.ok) {
    return
  }

  if (response.status === 422) {
    const message = await firstValidationMessage(response)
    throw new ApiError(message ?? 'The data was rejected by the API.', 422)
  }

  if (response.status === 404) {
    throw new ApiError('Device not found.', 404)
  }

  throw new ApiError(`Request failed with status ${response.status}.`, response.status)
}
