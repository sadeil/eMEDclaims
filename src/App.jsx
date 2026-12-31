import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Doctors from './pages/Doctors'
import DoctorAdd from './pages/DoctorAdd'
import DoctorDetails from './pages/DoctorDetails'
import Appointments from './pages/Appointments'
import AppointmentAdd from './pages/AppointmentAdd'
import ClinicEdit from './pages/ClinicEdit'
import ClinicInfo from './pages/ClinicInfo'
import PatientForm from './pages/PatientForm'
import PatientProfile from './pages/PatientProfile'
import Patients from './pages/Patients'
import Placeholder from './pages/Placeholder'
import UserAdd from './pages/UserAdd'
import Users from './pages/Users'
import TourLayer from './onboarding/TourLayer'
import { OnboardingProvider } from './onboarding/OnboardingProvider'

export default function App() {
  return (
    <OnboardingProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/users" element={<Users />} />
          <Route path="/users/add" element={<UserAdd />} />

          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/add" element={<DoctorAdd />} />
          <Route path="/doctors/:id" element={<DoctorDetails />} />

          <Route path="/appointments" element={<Appointments />} />
          <Route path="/appointments/add" element={<AppointmentAdd />} />

          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/new" element={<PatientForm />} />
          <Route path="/patients/:id" element={<PatientProfile />} />
          <Route path="/patients/:id/edit" element={<PatientForm />} />

          <Route path="/clinic" element={<ClinicInfo />} />
          <Route path="/clinic/edit" element={<Navigate to="/clinic/edit/basic" replace />} />
          <Route path="/clinic/edit/:section" element={<ClinicEdit />} />

          {/* Sidebar destinations that were not in the reference screenshots */}
          <Route
            path="/appointments/queue"
            element={<Placeholder titleKey="nav.todaysQueue" />}
          />
          <Route
            path="/pharmacy"
            element={<Placeholder titleKey="nav.pharmacy" groupKey="nav.groupClinical" />}
          />
          <Route
            path="/laboratory"
            element={<Placeholder titleKey="nav.laboratory" groupKey="nav.groupClinical" />}
          />
          <Route
            path="/radiology"
            element={<Placeholder titleKey="nav.radiology" groupKey="nav.groupClinical" />}
          />
          <Route
            path="/lab-results"
            element={<Placeholder titleKey="nav.labResults" groupKey="nav.groupClinical" />}
          />
          <Route
            path="/financial-claims"
            element={<Placeholder titleKey="nav.financialClaims" groupKey="nav.groupReports" />}
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>

      <TourLayer />
    </OnboardingProvider>
  )
}
