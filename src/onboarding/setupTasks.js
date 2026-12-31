/**
 * The setup layer, derived entirely from live application state.
 *
 * This is deliberately separate from the orientation tour: the tour explains
 * how eMED fits together, these tasks are real work the administrator does
 * when they are ready. Nothing here is forced, nothing opens a form on its
 * own -- each task just points at the right place.
 *
 * A task is `done` purely because the data says so, so the list stays honest
 * if the administrator does the work before, during or long after the tour.
 *
 * Copy comes through `t`, so the same four tasks -- same ids, same order, same
 * links -- are produced in either language.
 */

const hasHours = (d) => Boolean(d.workingHours?.some((h) => h.enabled))

export function buildSetupTasks({ doctors, users, t }) {
  const active = doctors.filter((d) => d.status === 'Active')
  const missingHours = active.filter((d) => !hasHours(d))
  const missingAccount = active.filter((d) => !d.account)
  // Anyone who is not the seeded admin and not a doctor login counts as staff.
  const staff = users.filter((u) => u.role !== 'Admin' && u.role !== 'Doctor')

  // Shared by the two doctor-dependent tasks.
  const blockedStatus = () =>
    doctors.length > 0 ? t('setup.noActiveDoctors') : t('setup.addDoctorFirst')

  const tasks = [
    {
      id: 'doctors',
      title: t('setup.doctorsTitle'),
      detail: t('setup.doctorsDetail'),
      done: doctors.length > 0,
      status: doctors.length > 0 ? t('setup.doctorsStatus', { count: doctors.length }) : null,
      action: { label: t('setup.doctorsAction'), to: '/doctors' },
    },
    {
      id: 'hours',
      title: t('setup.hoursTitle'),
      detail: t('setup.hoursDetail'),
      // Vacuously true with no doctors, so require at least one.
      done: active.length > 0 && missingHours.length === 0,
      blocked: active.length === 0,
      status:
        active.length === 0
          ? blockedStatus()
          : missingHours.length > 0
            ? t('setup.hoursStatusMissing', { count: missingHours.length, total: active.length })
            : t('setup.hoursStatusReady', { count: active.length }),
      action: missingHours[0]
        ? {
            label: t('setup.hoursAction', { name: missingHours[0].fullName }),
            to: `/doctors/${missingHours[0].id}?tab=working-hours`,
          }
        : null,
    },
    {
      id: 'access',
      title: t('setup.accessTitle'),
      detail: t('setup.accessDetail'),
      optional: true,
      done: active.length > 0 && missingAccount.length === 0,
      blocked: active.length === 0,
      status:
        active.length === 0
          ? blockedStatus()
          : missingAccount.length > 0
            ? t('setup.accessStatusMissing', { count: missingAccount.length })
            : t('setup.accessStatusReady'),
      action: missingAccount[0]
        ? {
            label: t('setup.accessAction', { name: missingAccount[0].fullName }),
            to: `/doctors/${missingAccount[0].id}`,
          }
        : null,
    },
    {
      id: 'staff',
      title: t('setup.staffTitle'),
      detail: t('setup.staffDetail'),
      optional: true,
      done: staff.length > 0,
      status: staff.length > 0 ? t('setup.staffStatus', { count: staff.length }) : null,
      action: { label: t('setup.staffAction'), to: '/users' },
    },
  ]

  const required = tasks.filter((t2) => !t2.optional)
  return {
    tasks,
    doneCount: tasks.filter((t2) => t2.done).length,
    total: tasks.length,
    allRequiredDone: required.every((t2) => t2.done),
    allDone: tasks.every((t2) => t2.done),
  }
}
