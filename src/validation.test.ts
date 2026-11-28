import { describe, expect, it } from 'vitest'
import { validatePing } from './validation'

const VALID_UUID = '7f3c2a10-5b1e-4c8d-9a2f-1e6b0c4d8a71'

describe('validatePing', () => {
  it.each(['', '   '])('requires uuid (%j)', (uuid) => {
    expect(validatePing({ uuid, battery: '50' })).toEqual({
      uuid: 'UUID is required.',
    })
  })

  it.each(['', 'abc', '-1', '101', '50.5'])(
    'rejects battery %j',
    (battery) => {
      expect(validatePing({ uuid: VALID_UUID, battery })).toEqual({
        battery_percent: 'Battery must be a whole number from 0 to 100.',
      })
    },
  )

  it.each(['0', '85', '100'])('accepts battery %j', (battery) => {
    expect(validatePing({ uuid: VALID_UUID, battery })).toEqual({})
  })

  it('reports both fields at once', () => {
    expect(Object.keys(validatePing({ uuid: '', battery: '' }))).toEqual([
      'uuid',
      'battery_percent',
    ])
  })
})
