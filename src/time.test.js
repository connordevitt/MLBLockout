import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatWhen, lockoutDay, daysBetween, localDay, timeAgo } from './time.js'

test('time since the lockout started', () => {
  const at = (iso) => timeAgo(start, Date.parse(iso))
  assert.match(at('2026-12-02T00:31:00-05:00'), /\b30\b/) // minutes
  assert.match(at('2026-12-02T22:01:00-05:00'), /\b22\b/) // hours
  assert.match(at('2026-12-05T01:00:00-05:00'), /\b3\b/) // days
  assert.match(at('2026-12-01T00:00:00-05:00'), /\b0\b/) // never negative
})

test('calendar day math', () => {
  assert.equal(daysBetween('2026-12-02', '2027-03-24'), 112)
  assert.equal(daysBetween('2027-02-28', '2027-03-01'), 1)
  assert.equal(localDay(new Date(2026, 11, 2, 23, 59)), '2026-12-02') // local late evening stays on the same date
})

const start = '2026-12-02T00:01:00-05:00'

test('lockout day counter', () => {
  assert.equal(lockoutDay(start, Date.parse('2026-12-01T12:00:00-05:00')), 0) // before it began
  assert.equal(lockoutDay(start, Date.parse(start)), 1)
  assert.equal(lockoutDay(start, Date.parse('2026-12-03T00:00:00-05:00')), 1)
  assert.equal(lockoutDay(start, Date.parse('2026-12-03T00:01:00-05:00')), 2)
})

// Catches a dropped timeZone: 'UTC' on any machine west of UTC (e.g. the Americas).
test('date-only values never shift a day', () => {
  assert.match(formatWhen('2026-11-03'), /\b3\b/)
  assert.doesNotMatch(formatWhen('2026-11-03'), /\b[24]\b/)
})
