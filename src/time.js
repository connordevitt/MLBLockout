// `when` is either a calendar date ('2026-11-03') or an exact moment with an offset
// ('2026-12-02T00:01:00-05:00'). Moments render in the reader's timezone; plain dates
// have no time to convert, so they render as-is (formatted in UTC so they can't shift a day).
const date = { month: 'short', day: 'numeric', year: 'numeric' }
const moment = new Intl.DateTimeFormat(undefined, { ...date, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
const day = new Intl.DateTimeFormat(undefined, { ...date, timeZone: 'UTC' })

export const isDateOnly = (when) => /^\d{4}-\d{2}-\d{2}$/.test(when)

export const formatWhen = (when) => (isDateOnly(when) ? day : moment).format(new Date(when))

export const readerTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

// The reader's own calendar date, as 'YYYY-MM-DD'.
export const localDay = (now = Date.now()) => {
  const d = new Date(now)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Whole days from one 'YYYY-MM-DD' to another.
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

// Day 1 is the first 24 hours after the lockout began.
export const lockoutDay = (start, now = Date.now()) => Math.max(0, Math.floor((now - new Date(start)) / 864e5) + 1)
