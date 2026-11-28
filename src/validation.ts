export type PingFormValues = {
  uuid: string
  battery: string
}

export type PingFormErrors = {
  uuid?: string
  battery_percent?: string
}

const WHOLE_NUMBER = /^\d+$/
const UUID_FORMAT = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i

export function validatePing(values: PingFormValues): PingFormErrors {
  const errors: PingFormErrors = {}

  const uuid = values.uuid.trim()
  if (uuid === '') {
    errors.uuid = 'UUID is required.'
  } else if (!UUID_FORMAT.test(uuid)) {
    errors.uuid = 'UUID must be in the format xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.'
  }

  const battery = values.battery.trim()
  if (!WHOLE_NUMBER.test(battery) || Number(battery) > 100) {
    errors.battery_percent = 'Battery must be a whole number from 0 to 100.'
  }

  return errors
}
