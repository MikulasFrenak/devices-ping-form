import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, sendPing } from '../api/ping'
import { PingForm } from './PingForm'

vi.mock('../api/ping', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/ping')>()),
  sendPing: vi.fn(),
}))

const sendPingMock = vi.mocked(sendPing)
const UUID = '7f3c2a10-5b1e-4c8d-9a2f-1e6b0c4d8a71'

async function fillAndSend(uuid: string, battery: string) {
  const user = userEvent.setup()
  if (uuid) await user.type(screen.getByLabelText(/uuid/i), uuid)
  if (battery) await user.type(screen.getByLabelText(/battery/i), battery)
  await user.click(screen.getByRole('button', { name: 'Send' }))
  return user
}

describe('PingForm', () => {
  afterEach(() => {
    sendPingMock.mockReset()
  })

  it('shows errors next to both fields and does not send an empty form', async () => {
    render(<PingForm />)

    await fillAndSend('', '')

    const uuid = screen.getByLabelText(/uuid/i)
    const battery = screen.getByLabelText(/battery/i)
    expect(uuid).toHaveAttribute('aria-invalid', 'true')
    expect(uuid).toHaveAccessibleDescription('UUID is required.')
    expect(battery).toHaveAttribute('aria-invalid', 'true')
    expect(battery).toHaveAccessibleDescription(
      'Battery must be a whole number from 0 to 100.',
    )
    expect(sendPingMock).not.toHaveBeenCalled()
  })

  it('shows a field error when the field is left, before Send', async () => {
    const user = userEvent.setup()
    render(<PingForm />)
    const uuid = screen.getByLabelText(/uuid/i)

    await user.type(uuid, 'sad')
    expect(uuid).not.toHaveAttribute('aria-invalid')

    await user.tab()

    expect(uuid).toHaveAttribute('aria-invalid', 'true')
    expect(uuid).toHaveAccessibleDescription(
      'UUID must be in the format xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.',
    )
    expect(screen.getByLabelText(/battery/i)).not.toHaveAttribute('aria-invalid')
  })

  it('clears the field error as soon as the value is fixed', async () => {
    const user = userEvent.setup()
    render(<PingForm />)
    const uuid = screen.getByLabelText(/uuid/i)
    await user.type(uuid, 'sad')
    await user.tab()

    await user.clear(uuid)
    await user.type(uuid, UUID)

    expect(uuid).not.toHaveAttribute('aria-invalid')
    expect(uuid).not.toHaveAccessibleDescription()
  })

  it('does not send a uuid in the wrong format', async () => {
    render(<PingForm />)

    await fillAndSend('sad', '85')

    expect(screen.getByLabelText(/uuid/i)).toHaveAccessibleDescription(
      'UUID must be in the format xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.',
    )
    expect(sendPingMock).not.toHaveBeenCalled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('sends the uuid and the battery as a number', async () => {
    sendPingMock.mockResolvedValue()
    render(<PingForm />)

    await fillAndSend(UUID, '85')

    expect(sendPingMock).toHaveBeenCalledWith({ uuid: UUID, battery_percent: 85 })
  })

  it('disables the button while sending', async () => {
    sendPingMock.mockReturnValue(new Promise(() => {}))
    render(<PingForm />)

    await fillAndSend(UUID, '85')

    const button = screen.getByRole('button', { name: 'Sending…' })
    expect(button).toBeDisabled()
  })

  it('keeps the status live region in the page before any message', () => {
    render(<PingForm />)

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('shows a success message', async () => {
    sendPingMock.mockResolvedValue()
    render(<PingForm />)

    await fillAndSend(UUID, '85')

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Data sent successfully',
    )
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
  })

  it('shows the API error and enables the button again', async () => {
    sendPingMock.mockRejectedValue(
      new ApiError('The battery percent field must be an integer.', 422),
    )
    render(<PingForm />)

    await fillAndSend(UUID, '85')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The battery percent field must be an integer.',
    )
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
  })

  it('shows a generic message when an unexpected error is thrown', async () => {
    sendPingMock.mockRejectedValue(new Error('boom'))
    render(<PingForm />)

    await fillAndSend(UUID, '85')

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong.')
  })

  it('clears the previous message on a new submit', async () => {
    sendPingMock.mockResolvedValueOnce()
    render(<PingForm />)
    const user = await fillAndSend(UUID, '85')
    expect(await screen.findByRole('status')).toBeInTheDocument()

    sendPingMock.mockReturnValueOnce(new Promise(() => {}))
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
