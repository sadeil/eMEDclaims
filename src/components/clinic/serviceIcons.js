import {
  Activity,
  Baby,
  Bone,
  Brain,
  Eye,
  FileText,
  Headset,
  HeartPulse,
  Microscope,
  Pill,
  Smile,
  Stethoscope,
  Syringe,
} from 'lucide-react'

/**
 * Icons a clinic service can carry. Services store the key, never the
 * component, so the saved record stays plain JSON.
 */
export const SERVICE_ICONS = {
  checkup: Stethoscope,
  chronic: HeartPulse,
  vaccines: Syringe,
  consult: Headset,
  reports: FileText,
  lab: Microscope,
  pharmacy: Pill,
  pediatrics: Baby,
  dental: Smile,
  eyes: Eye,
  bones: Bone,
  neuro: Brain,
  general: Activity,
}

export const serviceIcon = (key) => SERVICE_ICONS[key] ?? Stethoscope
