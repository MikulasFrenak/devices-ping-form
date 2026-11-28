import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, sendPing } from './ping'

const payload = {
  uuid: '7f3c2a10-5b1e-4c8d-9a2f-1e6b0c4d8a71',
  battery_percent: 85,
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('sendPing', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('VITE_API_URL', 'http://api.test')
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('posts JSON with a numeric battery to /api/ping', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { status: 'ok' }))

    await sendPing(payload)

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://api.test/api/ping')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toEqual({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    })
    expect(JSON.parse(init?.body as string)).toEqual({
      uuid: payload.uuid,
      battery_percent: 85,
    })
  })

  it('ignores a trailing slash in VITE_API_URL', async () => {
    vi.stubEnv('VITE_API_URL', 'http://api.test/')
    fetchMock.mockResolvedValue(jsonResponse(201, { status: 'ok' }))

    await sendPing(payload)

    expect(fetchMock.mock.calls[0][0]).toBe('http://api.test/api/ping')
  })

  it('throws the first Laravel validation message on 422', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, {
        message: 'The uuid field must be a valid UUID. (and 1 more error)',
        errors: {
          uuid: ['The uuid field must be a valid UUID.'],
          battery_percent: ['The battery percent field must not be greater than 100.'],
        },
      }),
    )

    const error = await sendPing(payload).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 422,
      message: 'The uuid field must be a valid UUID.',
    })
  })

  it('falls back to a generic message on 422 without errors', async () => {
    fetchMock.mockResolvedValue(new Response('not json', { status: 422 }))

    await expect(sendPing(payload)).rejects.toMatchObject({
      status: 422,
      message: 'The data was rejected by the API.',
    })
  })

  it('throws "Device not found." on 404', async () => {
    fetchMock.mockResolvedValue(jsonResponse(404, { message: 'Not Found' }))

    await expect(sendPing(payload)).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Device not found.',
    })
  })

  it('throws a message with the status on other errors', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, { message: 'Server Error' }))

    await expect(sendPing(payload)).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message: 'Request failed with status 500.',
    })
  })

  it('throws a network error when fetch rejects', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(sendPing(payload)).rejects.toMatchObject({
      name: 'ApiError',
      status: null,
      message: 'Network error, is the API running?',
    })
  })
})
