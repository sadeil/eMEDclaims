import { useSyncExternalStore } from 'react'
import { PATIENT_DIRECTORY } from '../../data/mockData'

/**
 * Session-only patient list for the Patients UI preview. Edits and new
 * patients show up across the list, profile and edit pages, and a page reload
 * returns to the sample records. Nothing is sent or stored anywhere.
 */
let patients = PATIENT_DIRECTORY
const listeners = new Set()

const emit = () => listeners.forEach((l) => l())
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const usePatients = () => useSyncExternalStore(subscribe, () => patients)

export const savePatient = (record) => {
  if (record.id) {
    patients = patients.map((p) => (p.id === record.id ? { ...p, ...record } : p))
    emit()
    return record.id
  }
  const id = Math.max(0, ...patients.map((p) => p.id)) + 1
  patients = [...patients, { appointments: [], ...record, id }]
  emit()
  return id
}
