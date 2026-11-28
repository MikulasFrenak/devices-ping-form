import { useState, type FormEvent } from 'react'
import { ApiError, sendPing } from '../api/ping'
import { validatePing, type PingFormErrors } from '../validation'
import { StatusMessage } from './StatusMessage'

type Status = 'idle' | 'loading' | 'success' | 'error'

const SUCCESS_MESSAGE = 'Data sent successfully'

export function PingForm() {
  const [uuid, setUuid] = useState('')
  const [battery, setBattery] = useState('')
  const [errors, setErrors] = useState<PingFormErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  const isLoading = status === 'loading'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('idle')
    setMessage('')

    const validationErrors = validatePing({ uuid, battery })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setStatus('loading')
    try {
      await sendPing({ uuid: uuid.trim(), battery_percent: Number(battery) })
      setStatus('success')
      setMessage(SUCCESS_MESSAGE)
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof ApiError ? error.message : 'Something went wrong.')
    }
  }

  return (
    <form className="ping-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="uuid">UUID</label>
        <input
          id="uuid"
          name="uuid"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={uuid}
          onChange={(event) => setUuid(event.target.value)}
          aria-invalid={errors.uuid ? true : undefined}
          aria-describedby={errors.uuid ? 'uuid-error' : undefined}
        />
        {errors.uuid && (
          <p id="uuid-error" className="field-error">
            {errors.uuid}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="battery_percent">Battery (%)</label>
        <input
          id="battery_percent"
          name="battery_percent"
          type="number"
          inputMode="numeric"
          min={0}
          max={100}
          step={1}
          value={battery}
          onChange={(event) => setBattery(event.target.value)}
          aria-invalid={errors.battery_percent ? true : undefined}
          aria-describedby={errors.battery_percent ? 'battery-error' : undefined}
        />
        {errors.battery_percent && (
          <p id="battery-error" className="field-error">
            {errors.battery_percent}
          </p>
        )}
      </div>

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Sending…' : 'Send'}
      </button>

      <StatusMessage
        type={status === 'success' || status === 'error' ? status : null}
        message={message}
      />
    </form>
  )
}
