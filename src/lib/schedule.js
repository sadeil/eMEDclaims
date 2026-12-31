import { WEEK_DAYS } from '../data/mockData'

/* ----------------------------------------------------------- date helpers */

export const toISODate = (d) => {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const fromISODate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** "20/09/2026" -- the format the reference Date field shows. */
export const formatDisplayDate = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export const startOfWeek = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - d.getDay()) // weeks run Sunday -> Saturday
  return d
}

export const addDays = (date, n) => {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

// Calendar labels are produced by Intl rather than a hard-coded month list, so
// Arabic gets its own month and weekday names. Both locales keep a Gregorian
// calendar and Latin digits, matching the reference screens.
const intlLocale = (lang) => (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US')

const monthName = (d, lang) => d.toLocaleDateString(intlLocale(lang), { month: 'short' })

/** "20-26 Sep, 2026" or "28 Sep - 4 Oct, 2026" when the week spans months. */
export const formatWeekRange = (start, lang = 'en') => {
  const end = addDays(start, 6)
  const sameMonth = start.getMonth() === end.getMonth()
  const sameYear = start.getFullYear() === end.getFullYear()
  if (sameMonth && sameYear) {
    return `${start.getDate()}-${end.getDate()} ${monthName(start, lang)}, ${start.getFullYear()}`
  }
  if (sameYear) {
    return `${start.getDate()} ${monthName(start, lang)} - ${end.getDate()} ${monthName(end, lang)}, ${start.getFullYear()}`
  }
  return `${start.getDate()} ${monthName(start, lang)} ${start.getFullYear()} - ${end.getDate()} ${monthName(end, lang)} ${end.getFullYear()}`
}

export const formatDayHeader = (d, lang = 'en') =>
  `${d.getDate()} ${d.toLocaleDateString(intlLocale(lang), { weekday: 'short' })}`

export const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/* ------------------------------------------------------------ time helpers */

/** "08:00 AM" -> minutes since midnight. Returns null when unparseable. */
export const parseTime = (label) => {
  const m = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)?\s*$/i.exec(label || '')
  if (!m) return null
  let h = Number(m[1])
  const min = Number(m[2])
  const mer = m[3]?.toUpperCase()
  if (mer === 'PM' && h !== 12) h += 12
  if (mer === 'AM' && h === 12) h = 0
  if (h > 23 || min > 59) return null
  return h * 60 + min
}

export const formatTime = (minutes) => {
  const h24 = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  const mer = h24 >= 12 ? 'PM' : 'AM'
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${mer}`
}

export const hourLabel = (h) => {
  const mer = h >= 12 ? 'PM' : 'AM'
  const hh = h % 12 === 0 ? 12 : h % 12
  return `${String(hh).padStart(2, '0')} ${mer}`
}

/* -------------------------------------------------------- availability */

const isPaused = (doctor, iso) =>
  (doctor.pauseSchedules || []).some((p) => iso >= p.from && iso <= p.to)

/**
 * Builds the real slot list for a doctor on a date, from that doctor's own
 * working hours and booking rules. Nothing here is a guess: if the doctor does
 * not work that day, or the date is past the advance-booking limit, or every
 * slot is taken, the caller is told why instead of being offered a slot.
 *
 * Returns { slots, reason }.
 *  - slots: [{ time, minutes, taken, full, remaining }]
 *  - reason: { key, vars } naming the explanation, or null. The scheduler
 *    stays language-free: the caller resolves the key through the dictionary,
 *    so the same logic serves both languages.
 */
export function getAvailableSlots(doctor, iso, appointments = []) {
  if (!doctor || !iso) return { slots: [], reason: null }

  if (doctor.status !== 'Active') {
    return { slots: [], reason: { key: 'slots.inactive', vars: { name: doctor.fullName } } }
  }

  const date = fromISODate(iso)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (date < today) {
    return { slots: [], reason: { key: 'slots.past' } }
  }

  const rules = doctor.bookingRules || {}
  const limitDays = Number(rules.advanceBookingLimit)
  if (Number.isFinite(limitDays) && limitDays > 0) {
    const maxDate = addDays(today, limitDays)
    if (date > maxDate) {
      return {
        slots: [],
        reason: {
          key: 'slots.advanceLimit',
          vars: { name: doctor.fullName, days: limitDays },
        },
      }
    }
  }

  if (isPaused(doctor, iso)) {
    return { slots: [], reason: { key: 'slots.paused', vars: { name: doctor.fullName } } }
  }

  const dayName = WEEK_DAYS[date.getDay()]
  const day = (doctor.workingHours || []).find((h) => h.day === dayName)
  if (!day || !day.enabled) {
    return {
      slots: [],
      reason: { key: 'slots.dayOff', vars: { name: doctor.fullName, day: dayName } },
    }
  }

  const from = parseTime(day.start)
  const to = parseTime(day.end)
  if (from == null || to == null || to <= from) {
    return {
      slots: [],
      reason: { key: 'slots.invalidHours', vars: { name: doctor.fullName, day: dayName } },
    }
  }

  const step = Number(rules.visitPeriod) > 0 ? Number(rules.visitPeriod) : 15
  const overlapAllowed = rules.allowOverlap === 'Yes'
  const perSlot = overlapAllowed ? Math.max(1, Number(rules.maxPatientsPerSlot) || 1) : 1

  const booked = appointments.filter((a) => a.doctorId === doctor.id && a.date === iso)

  const slots = []
  for (let m = from; m + step <= to; m += step) {
    const time = formatTime(m)
    const count = booked.filter((a) => a.time === time).length
    const remaining = perSlot - count
    slots.push({ time, minutes: m, taken: count, full: remaining <= 0, remaining })
  }

  const openCount = slots.filter((s) => !s.full).length
  if (openCount === 0) {
    return { slots, reason: { key: 'slots.fullyBooked', vars: { name: doctor.fullName } } }
  }
  return { slots, reason: null }
}

/** Consultation types a doctor actually supports, per their profile. */
export function getConsultationTypes(doctor) {
  if (!doctor) return []
  const out = []
  if (doctor.supportsOnsite === 'Yes') out.push('In-Clinic')
  if (doctor.supportsOnline === 'Yes') out.push('Online')
  return out
}

/** Nearest slot at or after a clicked calendar time, if one is open. */
export function matchSlotForTime(slots, minutes) {
  const open = slots.filter((s) => !s.full)
  if (!open.length) return null
  const exact = open.find((s) => s.minutes === minutes)
  if (exact) return exact
  return open.find((s) => s.minutes >= minutes) || null
}
