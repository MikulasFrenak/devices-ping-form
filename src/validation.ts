export type PingFormValues = {
  uuid: string
  battery: string
}

export type PingFormErrors = {
  uuid?: string
  battery_percent?: string
}

const WHOLE_NUMBER = /^\d+$/

export function validatePing(values: PingFormValues): PingFormErrors {
  const errors: PingFormErrors = {}

  if (values.uuid.trim() === '') {
    errors.uuid = 'UUID is required.'
  }

  const battery = values.battery.trim()
  if (!WHOLE_NUMBER.test(battery) || Number(battery) > 100) {
    errors.battery_percent = 'Battery must be a whole number from 0 to 100.'
  }

  return errors
}
