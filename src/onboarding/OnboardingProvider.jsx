import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../store/AppStore'
import { useLang } from '../i18n/LanguageProvider'
import { buildTour } from './steps'
import { buildSetupTasks } from './setupTasks'

const STORAGE_KEY = 'emed.onboarding.v3'
const OnboardingContext = createContext(null)

const load = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const save = (state) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* private browsing or quota -- guidance still works, it just won't persist */
  }
}

/** Does the current location satisfy everything a stop requires? */
export const locationMatches = (step, location) => {
  if (!step?.route) return true
  const [path, query] = step.route.split('?')
  if (location.pathname !== path) return false
  const want = new URLSearchParams(query || '')
  const have = new URLSearchParams(location.search)
  for (const [k, v] of want) {
    if (have.get(k) !== v) return false
  }
  for (const k of step.absentParams || []) {
    if (have.has(k)) return false
  }
  return true
}

export function OnboardingProvider({ children }) {
  const { admin, doctors, users, queue, appointments, onDutyDoctors } = useApp()
  // Only the *copy* of a stop depends on the language: ids, order and targets
  // do not, so switching language keeps the current stop rather than restarting.
  const { t } = useLang()
  const location = useLocation()
  const navigate = useNavigate()

  const [persisted] = useState(load)
  // 'welcome' -> the greeting, shown on every load | 'running' | 'done' | 'idle'
  const [status, setStatus] = useState('welcome')
  const [index, setIndex] = useState(0)
  const [pinnedDoctorId, setPinnedDoctorId] = useState(null)
  const [checklistOpen, setChecklistOpen] = useState(persisted?.checklistOpen ?? true)
  const [checklistDismissed, setChecklistDismissed] = useState(persisted?.checklistDismissed ?? false)
  const [offTrack, setOffTrack] = useState(false)

  useEffect(() => {
    save({ checklistOpen, checklistDismissed })
  }, [checklistOpen, checklistDismissed])

  /**
   * The doctor the tour walks through. Prefers one without a login so the
   * profile-versus-account stop is concrete, and is pinned for the run so
   * creating an account midway does not move the target.
   */
  const tourDoctor = useMemo(() => {
    const active = doctors.filter((d) => d.status === 'Active')
    if (pinnedDoctorId) {
      const pinned = active.find((d) => d.id === pinnedDoctorId)
      if (pinned) return pinned
    }
    return active.find((d) => !d.account) || active[0] || doctors[0] || null
  }, [doctors, pinnedDoctorId])

  const steps = useMemo(
    () => buildTour({ doctors, users, queue, appointments, tourDoctor, onDutyDoctors, t }),
    [doctors, users, queue, appointments, tourDoctor, onDutyDoctors, t],
  )

  const setup = useMemo(() => buildSetupTasks({ doctors, users, t }), [doctors, users, t])

  const step = status === 'running' ? steps[Math.min(index, steps.length - 1)] : null

  /* ----------------------------------------------------------- controls */

  const next = useCallback(() => {
    setOffTrack(false)
    setIndex((i) => {
      if (i + 1 >= steps.length) {
        setStatus('done')
        return i
      }
      return i + 1
    })
  }, [steps.length])

  const back = useCallback(() => {
    setOffTrack(false)
    setIndex((i) => (i > 0 ? i - 1 : i))
  }, [])

  const skip = useCallback(() => {
    setStatus('idle')
    setOffTrack(false)
  }, [])

  const beginFromWelcome = useCallback(() => {
    setPinnedDoctorId(tourDoctor?.id ?? null)
    setIndex(0)
    setOffTrack(false)
    setStatus('running')
  }, [tourDoctor])

  const declineFromWelcome = useCallback(() => setStatus('idle'), [])

  // Replaying the tour leaves a dismissed setup list closed. Once closed, the
  // list only comes back through "Show setup list" in the top-bar menu.
  const restart = useCallback(() => {
    setPinnedDoctorId(null)
    setIndex(0)
    setOffTrack(false)
    setStatus('welcome')
  }, [])

  const closeCompletion = useCallback(() => setStatus('idle'), [])

  const showChecklist = useCallback(() => {
    setChecklistDismissed(false)
    setChecklistOpen(true)
  }, [])

  /** Jump the tour to whichever stop belongs to the page on screen. */
  const jumpToCurrentPage = useCallback(() => {
    const here = steps.findIndex((s) => s.route.split('?')[0] === location.pathname)
    if (here < 0) return
    setPinnedDoctorId((p) => p ?? tourDoctor?.id ?? null)
    setIndex(here)
    setOffTrack(false)
    setStatus('running')
  }, [steps, location.pathname, tourDoctor])

  const hasStopForThisPage = useMemo(
    () => steps.some((s) => s.route.split('?')[0] === location.pathname),
    [steps, location.pathname],
  )

  const backToStep = useCallback(() => {
    if (step?.route) navigate(step.route)
    setOffTrack(false)
  }, [step, navigate])

  /* ------------------------------------- keep the route and stop in sync */

  const lastStepId = useRef(null)
  const lastUrl = useRef(null)

  useEffect(() => {
    if (status !== 'running' || !step) return
    const here = location.pathname + location.search

    // Telling "the stop moved" apart from "the administrator moved" is what
    // keeps this race-free: only one of the two can explain a mismatch.
    const stepChanged = lastStepId.current !== step.id
    const urlChanged = lastUrl.current !== here
    lastStepId.current = step.id
    lastUrl.current = here

    if (locationMatches(step, location)) {
      setOffTrack(false)
      return
    }
    if (stepChanged) {
      navigate(step.route)
      return
    }
    if (urlChanged) setOffTrack(true)
  }, [status, step, location, navigate])

  // Escape leaves the tour from anywhere.
  useEffect(() => {
    if (status !== 'running') return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status, skip])

  const value = useMemo(
    () => ({
      admin,
      status,
      step,
      steps,
      index,
      offTrack,
      tourDoctor,
      setup,
      checklistOpen,
      checklistDismissed,
      setChecklistOpen,
      dismissChecklist: () => setChecklistDismissed(true),
      showChecklist,
      hasStopForThisPage,
      jumpToCurrentPage,
      next,
      back,
      skip,
      beginFromWelcome,
      declineFromWelcome,
      restart,
      closeCompletion,
      backToStep,
    }),
    [
      admin,
      status,
      step,
      steps,
      index,
      offTrack,
      tourDoctor,
      setup,
      checklistOpen,
      checklistDismissed,
      showChecklist,
      hasStopForThisPage,
      jumpToCurrentPage,
      next,
      back,
      skip,
      beginFromWelcome,
      declineFromWelcome,
      restart,
      closeCompletion,
      backToStep,
    ],
  )

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext)
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider')
  return ctx
}
