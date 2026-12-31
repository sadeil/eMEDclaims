/**
 * The guided tour: one ordered journey with one running step count.
 *
 * The order follows how a facility is actually set up rather than the order of
 * the sidebar: the team first, then the doctors and the schedule that makes
 * them bookable, then the booking screens, and finally the Dashboard, which is
 * where everything you just configured shows up.
 *
 * The same rule decides what earns a stop: would a new administrator genuinely
 * need this, or does the label already say it? Add Doctor and Add User have no
 * stop of their own, because their fields explain themselves.
 *
 * Stops that depend on data that does not exist are dropped before numbering,
 * so "Step 3 of 7" always counts stops that will really be shown.
 *
 * Copy resolves through `t` at build time, so the same stops -- same ids, same
 * order, same targets -- are produced in either language. Only the words
 * change, which is what lets a language switch keep the current stop.
 */

const nameList = (names, t) =>
  names.length === 1
    ? names[0]
    : names.length === 2
      ? t('list.two', { a: names[0], b: names[1] })
      : t('list.many', { a: names[0], b: names[1], count: names.length - 2 })

export function buildTour(ctx) {
  const { doctors, users, queue, appointments, tourDoctor, onDutyDoctors = [], t } = ctx

  const active = doctors.filter((d) => d.status === 'Active')
  const missingHours = active.filter((d) => !d.workingHours?.some((h) => h.enabled))
  const waiting = queue.filter((q) => q.status === 'waiting').length
  const booked = appointments.length
  const doctorLogins = users.filter((u) => u.role === 'Doctor').length

  const stops = []

  /* -------------------------------------------------------- 1. Your team */
  stops.push({
    id: 'users',
    route: '/users',
    target: '[data-tour="add-user-btn"]',
    placement: 'left',
    title: t('step.usersList.title'),
    body: t('step.usersList.body'),
    note:
      doctorLogins > 0
        ? t('step.usersList.noteWithDoctors', { count: doctorLogins })
        : t('step.usersList.noteNoDoctors'),
  })

  /* ----------------------------------------------------- 2. Your doctors */
  stops.push(
    active.length === 0
      ? {
          id: 'first-doctor',
          route: '/doctors',
          target: '[data-tour="add-doctor-btn"]',
          placement: 'left',
          title: t('step.firstDoctor.title'),
          body: t('step.firstDoctor.body'),
          note: t('step.firstDoctor.note'),
        }
      : {
          id: 'doctors',
          route: '/doctors',
          target: '[data-tour="add-doctor-btn"]',
          placement: 'left',
          title: t('step.doctorsList.title'),
          body: t('step.doctorsList.body'),
          note:
            missingHours.length > 0
              ? t('step.doctorsList.noteMissing', {
                  names: nameList(missingHours.map((d) => d.fullName), t),
                })
              : t('step.doctorsList.noteAllReady', { count: active.length }),
        },
  )

  /* ----------------------- 3-6. One doctor, end to end (when one exists) */
  if (tourDoctor) {
    const base = `/doctors/${tourDoctor.id}?tab=basic-information`
    const hasAccount = Boolean(tourDoctor.account)
    const thisDoctorHasHours = tourDoctor.workingHours?.some((h) => h.enabled)

    stops.push({
      id: 'doctor-account',
      route: base,
      absentParams: ['addUser', 'changePassword'],
      target: '[data-tour="doctor-account-btn"]',
      placement: 'bottom',
      title: t('step.account.title'),
      body: t('step.account.body'),
      note: hasAccount
        ? t('step.account.noteHas', { name: tourDoctor.fullName })
        : t('step.account.noteNone'),
    })

    stops.push({
      id: 'doctor-tabs',
      route: base,
      absentParams: ['addUser', 'changePassword'],
      // Target the Working Hours button itself rather than its shared tab bar,
      // so the spotlight follows the exact tab bounds in both LTR and RTL.
      target: '[data-tour="tab-working-hours"]',
      placement: 'right',
      title: t('step.hours.title'),
      body: t('step.hours.body'),
      note: thisDoctorHasHours
        ? missingHours.length > 0
          ? t('step.hours.noteMissing', {
              names: nameList(missingHours.map((d) => d.fullName), t),
            })
          : t('step.hours.noteAllReady')
        : t('step.hours.noteThisDoctor', { name: tourDoctor.fullName }),
    })

    stops.push({
      id: 'hours',
      route: `/doctors/${tourDoctor.id}?tab=working-hours`,
      absentParams: ['edit'],
      target: '[data-tour="working-hours-edit"]',
      placement: 'left',
      title: t('step.hoursEdit.title'),
      body: t('step.hoursEdit.body'),
      note: t('step.hoursEdit.note'),
    })

    stops.push({
      id: 'advance-booking-limit',
      // This comes before the capacity examples so administrators first learn
      // how far ahead appointments can be made.
      route: `/doctors/${tourDoctor.id}?tab=working-hours&edit=1`,
      target: '[data-tour="advance-booking-limit"]',
      placement: 'top',
      title: t('step.advanceBookingLimit.title'),
      body: t('step.advanceBookingLimit.body'),
      note: t('step.advanceBookingLimit.note'),
    })

    // Show both booking-capacity choices as read-only tour examples. The query
    // parameter controls the preview only; it never changes the doctor's saved
    // booking rules.
    stops.push({
      id: 'booking-rules-single',
      route: `/doctors/${tourDoctor.id}?tab=working-hours&edit=1&tourOverlap=No`,
      target: '[data-tour="overlap-control"]',
      placement: 'top',
      title: t('step.bookingRules.single.title'),
      body: t('step.bookingRules.single.body'),
      note: t('step.bookingRules.single.note'),
    })

    stops.push({
      id: 'booking-rules-multiple',
      route: `/doctors/${tourDoctor.id}?tab=working-hours&edit=1&tourOverlap=Yes`,
      target: '[data-tour="booking-capacity"]',
      placement: 'top',
      title: t('step.bookingRules.multiple.title'),
      body: t('step.bookingRules.multiple.body'),
      note: t('step.bookingRules.multiple.note'),
    })
  }

  /* ---------------------------------------------- 7-8. Booking a patient */
  stops.push({
    id: 'calendar',
    route: '/appointments',
    target: '[data-tour="appointments-controls"]',
    placement: 'bottom',
    title: t('step.calendar.title'),
    body: t('step.calendar.body'),
    note: t('step.calendar.note'),
  })

  stops.push({
    id: 'slots',
    route: '/appointments/add',
    target: '[data-tour="appt-schedule"]',
    placement: 'right',
    title: t('step.slots.title'),
    body: t('step.slots.body'),
    note: t('step.slots.note'),
  })

  /* ------------------------------------------ 9-10. Where it all lands */
  // How a patient gets in comes first, then where they land: the queue card is
  // the pay-off for everything configured earlier, so the tour closes on it.
  stops.push({
    id: 'arrivals',
    route: '/dashboard',
    target: '[data-tour="patient-actions"]',
    placement: 'bottom',
    title: t('step.arrivals.title'),
    body: t('step.arrivals.body'),
    note: onDutyDoctors.length > 0 ? t('step.arrivals.note') : t('step.arrivals.noteNoShift'),
  })

  if (onDutyDoctors.length > 0) {
    stops.push({
      id: 'dashboard',
      route: '/dashboard',
      target: '[data-tour="doctor-queue-card"]',
      placement: 'right',
      title: t('step.dashboard.title'),
      body: t('step.dashboard.body'),
      note:
        waiting === 0 && booked === 0
          ? t('step.dashboard.noteEmpty')
          : t(booked === 1 ? 'step.dashboard.noteCountsOne' : 'step.dashboard.noteCounts', {
              waiting,
              booked,
            }),
    })
  }

  return stops.map((s, i) => ({ ...s, step: i + 1, total: stops.length }))
}
