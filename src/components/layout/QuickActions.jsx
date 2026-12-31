import { CalendarPlus, ShieldCheck, UserRoundPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/Primitives'
import { useApp } from '../../store/AppStore'
import { useLang } from '../../i18n/LanguageProvider'

/**
 * The three global quick actions. Shared by ActionBar and the Dashboard so
 * both copies of the row open the same walk-in drawer.
 *
 * New Walk-in and New Appointment are the two patient workflows in eMED:
 * a walk-in joins a doctor's queue right now, an appointment is booked for a
 * date and time. They are deliberately separate entry points.
 */
export default function QuickActions() {
  const navigate = useNavigate()
  const { openWalkIn } = useApp()
  const { t } = useLang()

  return (
    <>
      {/* The two patient-arrival paths sit together so one spotlight can show
          both, which is how the tour explains the difference between them. */}
      <div className="flex items-center gap-3" data-tour="patient-actions">
        <Button icon={UserRoundPlus} kbd="&#8984;Q" data-tour="new-walkin-btn" onClick={() => openWalkIn()}>
          {t('action.newWalkIn')}
        </Button>
        <Button
          variant="outline"
          icon={CalendarPlus}
          kbd="&#8984;P"
          data-tour="new-appointment-btn"
          onClick={() => navigate('/appointments/add')}
        >
          {t('action.newAppointment')}
        </Button>
      </div>
      <Button variant="outline" icon={ShieldCheck}>
        {t('action.verifyInsurance')}
      </Button>
    </>
  )
}
