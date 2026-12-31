import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  ADMIN,
  CLINIC,
  QUEUE_STATUS,
  SEED_ALERTS,
  SEED_APPOINTMENTS,
  SEED_DOCTORS,
  SEED_PATIENTS,
  SEED_USERS,
  WEEK_DAYS,
} from '../data/mockData'
import { toISODate } from '../lib/schedule'

const AppStoreContext = createContext(null)

// Everything the administrator creates survives a refresh. Only transient UI
// (the open drawer, the toast) is left out, so a reload never restores a
// half-finished dialog.
const STORAGE_KEY = 'emed.app.v1'

const loadState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Wipes saved work and returns the prototype to the brand-new account. */
export const resetAppState = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* nothing to clear */
  }
}

/** A walk-in never starts on a doctor; the drawer opens on its first step. */
const EMPTY_WALK_IN = { open: false, step: 1, doctorId: null, patient: null }

/**
 * In-memory application state for the prototype.
 * Every mutation here is a *simulated* action -- nothing leaves the browser.
 */
export function AppStoreProvider({ children }) {
  const [saved] = useState(loadState)
  const [users, setUsers] = useState(saved?.users ?? SEED_USERS)
  const [doctors, setDoctors] = useState(saved?.doctors ?? SEED_DOCTORS)
  const [patients, setPatients] = useState(saved?.patients ?? SEED_PATIENTS)
  const [appointments, setAppointments] = useState(saved?.appointments ?? SEED_APPOINTMENTS)
  const [clinic, setClinic] = useState(saved?.clinic ?? CLINIC)
  const [alerts] = useState(SEED_ALERTS)
  const [toast, setToast] = useState(null)

  // Walk-in patients waiting on (or being seen by) a doctor today.
  const [queue, setQueue] = useState(saved?.queue ?? [])
  // UI state for the walk-in drawer. It lives here rather than in a page so
  // the action bar, the keyboard shortcut and the guided tour can all drive it.
  const [walkIn, setWalkIn] = useState(EMPTY_WALK_IN)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ users, doctors, patients, appointments, queue, clinic }),
      )
    } catch {
      /* private browsing or quota -- the prototype still works for this session */
    }
  }, [users, doctors, patients, appointments, queue, clinic])

  const notify = useCallback((message, kind = 'simulated') => {
    setToast({ message, kind, at: Date.now() })
    window.clearTimeout(notify._t)
    notify._t = window.setTimeout(() => setToast(null), 4200)
  }, [])

  const addUser = useCallback(
    (user) => {
      const id = Math.max(0, ...users.map((u) => u.id)) + 1
      setUsers((prev) => [...prev, { ...user, id, status: 'Active' }])
      return id
    },
    [users],
  )

  const addDoctor = useCallback(
    (doctor) => {
      const id = Math.max(0, ...doctors.map((d) => d.id)) + 1
      setDoctors((prev) => [
        ...prev,
        {
          ...doctor,
          id,
          status: 'Active',
          account: null,
          pauseSchedules: [],
        },
      ])
      return id
    },
    [doctors],
  )

  const updateDoctor = useCallback((id, patch) => {
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }, [])

  const createDoctorAccount = useCallback(
    (id, account) => {
      updateDoctor(id, { account })
      // Doctor accounts also appear in the Users list, with the Doctor role.
      setUsers((prev) => {
        const doctor = doctors.find((d) => d.id === id)
        if (!doctor) return prev
        const nextId = Math.max(0, ...prev.map((u) => u.id)) + 1
        return [
          ...prev,
          {
            id: nextId,
            fullName: doctor.fullName,
            username: account.username,
            email: account.email,
            role: 'Doctor',
            status: 'Active',
          },
        ]
      })
    },
    [doctors, updateDoctor],
  )

  const addPauseSchedule = useCallback((id, schedule) => {
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, pauseSchedules: [...d.pauseSchedules, { ...schedule, id: Date.now() }] }
          : d,
      ),
    )
  }, [])

  const addAppointment = useCallback((appointment) => {
    const id = Date.now()
    setAppointments((prev) => [...prev, { ...appointment, id }])
    return id
  }, [])

  /** Merges edited clinic details over the current record. */
  const updateClinic = useCallback((patch) => {
    setClinic((prev) => ({ ...prev, ...patch }))
  }, [])

  const toggleDoctorStatus = useCallback((id) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: d.status === 'Active' ? 'Inactive' : 'Active' } : d)),
    )
  }, [])

  /* ------------------------------------------------------------- Patients */

  const addPatient = useCallback((patient) => {
    const id = Date.now()
    const record = { status: 'Active', ...patient, id }
    setPatients((prev) => [...prev, record])
    return record
  }, [])

  /* ------------------------------------------- Walk-in drawer + the queue */

  const openWalkIn = useCallback((patch = {}) => {
    setWalkIn({ ...EMPTY_WALK_IN, ...patch, open: true })
  }, [])

  const closeWalkIn = useCallback(() => setWalkIn(EMPTY_WALK_IN), [])

  /** Partial update that leaves the rest of the wizard untouched. */
  const patchWalkIn = useCallback((patch) => setWalkIn((prev) => ({ ...prev, ...patch })), [])

  /**
   * Adds a patient to a doctor's queue. `demo: true` marks an entry created by
   * the guided tour so it can be labelled in the UI and removed again.
   */
  const addToQueue = useCallback((entry) => {
    const id = `q${Date.now()}${Math.floor(Math.random() * 1000)}`
    setQueue((prev) => [
      ...prev,
      { status: QUEUE_STATUS.WAITING, arrivedAt: Date.now(), demo: false, ...entry, id },
    ])
    return id
  }, [])

  const callQueueEntry = useCallback((id) => {
    setQueue((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status: QUEUE_STATUS.IN_SESSION, calledAt: Date.now() } : q)),
    )
  }, [])

  const removeQueueEntry = useCallback((id) => {
    setQueue((prev) => prev.filter((q) => q.id !== id))
  }, [])

  /** Returns how many simulated entries were dropped, so callers can report it. */
  const clearDemoQueue = useCallback(() => {
    let removed = 0
    setQueue((prev) => {
      const next = prev.filter((q) => !q.demo)
      removed = prev.length - next.length
      return next
    })
    return removed
  }, [])

  const value = useMemo(() => {
    const activeDoctors = doctors.filter((d) => d.status === 'Active')
    // "On shift today" is derived, not stored: a doctor appears on the
    // Dashboard when their working hours actually cover today's weekday. That
    // keeps the Dashboard honest as soon as a schedule is edited.
    const todayName = WEEK_DAYS[new Date().getDay()]
    const onDuty = activeDoctors
      .filter((d) => d.workingHours?.some((h) => h.day === todayName && h.enabled))
      .sort((a, b) => (a.dutyOrder ?? 99) - (b.dutyOrder ?? 99))

    const waitingEntries = queue.filter((q) => q.status === QUEUE_STATUS.WAITING)
    const seenToday = queue.filter((q) => q.status === QUEUE_STATUS.DONE).length

    // Average wait is measured across everyone still waiting, in whole minutes.
    const avgWait = waitingEntries.length
      ? Math.round(
          waitingEntries.reduce((sum, q) => sum + (Date.now() - q.arrivedAt), 0) /
            waitingEntries.length /
            60000,
        )
      : 0

    const todayIso = toISODate(new Date())
    const expectedToday = appointments
      .filter((a) => a.date === todayIso)
      .sort((a, b) => a.time.localeCompare(b.time))

    return {
      // The facility name follows the clinic record, so an edit shows everywhere.
      admin: { ...ADMIN, facility: clinic.name.en },
      clinic,
      updateClinic,
      users,
      doctors,
      patients,
      appointments,
      alerts,
      queue,
      walkIn,
      toast,
      notify,
      addUser,
      addDoctor,
      updateDoctor,
      createDoctorAccount,
      addPauseSchedule,
      addAppointment,
      addPatient,
      toggleDoctorStatus,
      openWalkIn,
      closeWalkIn,
      patchWalkIn,
      addToQueue,
      callQueueEntry,
      removeQueueEntry,
      clearDemoQueue,
      getDoctor: (id) => doctors.find((d) => String(d.id) === String(id)),
      getPatient: (id) => patients.find((p) => String(p.id) === String(id)),
      queueFor: (doctorId) => queue.filter((q) => String(q.doctorId) === String(doctorId)),
      // Derived values used by the dashboard AND by adaptive tour copy.
      stats: {
        totalUsers: users.length,
        totalDoctors: doctors.length,
        activeDoctors: activeDoctors.length,
        onDutyDoctors: onDuty.length,
        doctorsWithoutAccount: activeDoctors.filter((d) => !d.account).length,
        totalAppointments: appointments.length,
        totalQueued: queue.length,
        seenToday,
        waiting: waitingEntries.length,
        upcoming: expectedToday.length,
        avgWait,
        expectedToday,
      },
      onDutyDoctors: onDuty,
    }
  }, [
    users,
    doctors,
    patients,
    appointments,
    alerts,
    queue,
    clinic,
    updateClinic,
    walkIn,
    toast,
    notify,
    addUser,
    addDoctor,
    updateDoctor,
    createDoctorAccount,
    addPauseSchedule,
    addAppointment,
    addPatient,
    toggleDoctorStatus,
    openWalkIn,
    closeWalkIn,
    patchWalkIn,
    addToQueue,
    callQueueEntry,
    removeQueueEntry,
    clearDemoQueue,
  ])

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('useApp must be used inside AppStoreProvider')
  return ctx
}
