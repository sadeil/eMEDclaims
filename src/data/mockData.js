// All values below are transcribed from the reference screenshots.
// This is mock, in-memory data only -- there is no backend.

// Free-text clinic details are stored in both languages, as the facility
// registers them, rather than being run through the UI dictionary.
export const CLINIC = {
  name: { en: 'Alnajar Clinic', ar: 'عيادة النجار' },
  tagline: {
    en: 'Integrated healthcare for a better life',
    ar: 'رعاية صحية متكاملة بجودة حياة أفضل',
  },
  type: { en: 'General Clinic', ar: 'عيادة عامة' },
  specialty: { en: 'General Medicine', ar: 'طب عام' },
  description: {
    en: 'Alnajar Clinic provides integrated medical services with high quality and outstanding care for every member of the family.',
    ar: 'عيادة النجار لتقديم خدمات طبية متكاملة بجودة عالية ورعاية متميزة لجميع أفراد العائلة.',
  },
  status: 'Active',
  // A data URL once the clinic uploads its own logo; null shows the default mark.
  logo: null,
  phone: '+970 59 123 4567',
  altPhone: '+970 59 765 4321',
  email: 'info@alnajarclinic.ps',
  website: 'https://www.alnajarclinic.ps',
  city: { en: 'Ramallah', ar: 'رام الله' },
  country: { en: 'Palestine', ar: 'فلسطين' },
  address: {
    en: 'Al-Istiqlal Street, Alnajar Building, 1st Floor',
    ar: 'شارع الاستقلال، عمارة النجار، الطابق الأول',
  },
  // Listed in the order the clinic week runs, starting on Saturday.
  hours: [
    { day: 'Saturday', start: '08:00', end: '16:00' },
    { day: 'Sunday', start: '08:00', end: '16:00' },
    { day: 'Monday', start: '08:00', end: '16:00' },
    { day: 'Tuesday', start: '08:00', end: '16:00' },
    { day: 'Wednesday', start: '08:00', end: '16:00' },
    { day: 'Thursday', start: '08:00', end: '16:00' },
    { day: 'Friday', closed: true },
  ],
  services: [
    { id: 'checkup', icon: 'checkup', en: 'General Medical Checkup', ar: 'الفحص الطبي العام' },
    { id: 'chronic', icon: 'chronic', en: 'Chronic Disease Follow-up', ar: 'متابعة الأمراض المزمنة' },
    { id: 'vaccines', icon: 'vaccines', en: 'Vaccinations', ar: 'التطعيمات' },
    { id: 'consult', icon: 'consult', en: 'Medical Consultations', ar: 'الاستشارات الطبية' },
    { id: 'reports', icon: 'reports', en: 'Medical Reports', ar: 'تقارير طبية' },
  ],
}

export const ADMIN = {
  id: 661,
  fullName: 'Sadeil Yassin',
  // The chrome renders the name exactly as it was registered, which is why the
  // top bar and sidebar read lowercase while the Users table shows the record.
  displayName: 'sadeil Yassin',
  firstName: 'Sadeil',
  username: 'sadeilYassin',
  email: 'bamim21847@duidir.com',
  role: 'Admin',
  facility: CLINIC.name.en,
}

// A freshly created facility has exactly one user: the administrator who
// registered it. Everything else appears only once it is added.
export const SEED_USERS = [
  {
    id: ADMIN.id,
    fullName: ADMIN.fullName,
    username: ADMIN.username,
    email: ADMIN.email,
    role: 'Admin',
    status: 'Active',
  },
]

export const SPECIALITIES = [
  'Internal Medicine',
  'Family Medicine',
  'Dermatology',
  'Ear, Nose and Throat (ENT)',
  'Dentistry',
  'Pediatrics',
  'Obstetrics and Gynecology',
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Ophthalmology',
  'Psychiatry',
  'Urology',
  'General Surgery',
]

export const ID_TYPES = ['National Id', 'Passport', 'Residency Id']
export const SALUTATIONS = ['Mr.', 'Mrs.', 'Ms.', 'Dr.']
export const USER_ROLES = ['Admin', 'Receptionist', 'Pharmacist', 'Lab Technician', 'Radiologist']
export const COUNTRY_CODES = ['+970', '+972', '+376', '+966', '+971']

export const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const fullWeek = (start = '08:00 AM', end = '05:00 PM') =>
  WEEK_DAYS.map((day) => ({ day, enabled: true, start, end }))

const emptyWeek = () => WEEK_DAYS.map((day) => ({ day, enabled: false, start: '', end: '' }))

export const DEFAULT_BOOKING_RULES = {
  visitPeriod: 15,
  receivePatientsBy: 'Reception Registration',
  advanceBookingLimit: 1,
  requireApproval: 'Yes',
  allowOverlap: 'Yes',
  maxPatientsPerSlot: 2,
}

export const RECEIVE_PATIENTS_BY = ['Reception Registration', 'Online Booking', 'Both']

export const SEED_DOCTORS = []

// Dashboard "Needs Attention" feed, transcribed from the dashboard screenshot.
export const SEED_ALERTS = []

// The rule text is a dictionary key rather than a finished string, so the
// checklist under every password field follows the interface language.
export const PASSWORD_RULES = [
  {
    id: 'case',
    labelKey: 'password.case',
    test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  { id: 'symbol', labelKey: 'password.symbol', test: (v) => /[^A-Za-z0-9]/.test(v) },
  { id: 'number', labelKey: 'password.number', test: (v) => /[0-9]/.test(v) },
  { id: 'length', labelKey: 'password.length', test: (v) => v.length >= 8 },
]

/* ------------------------------------------------------------ Appointments */

// The calendar legend in the reference shows exactly these two types.
export const CONSULTATION_TYPES = ['In-Clinic', 'Online']

// Synthetic patient records. Names, national IDs, member numbers and phone
// numbers are invented for the prototype -- nothing here is transcribed from a
// real record in the reference screenshots.
export const SEED_PATIENTS = []

// The patient the guided tour uses for its "Try It" simulation. Kept out of
// SEED_PATIENTS so a demo run never adds a record to the real patient list.
export const DEMO_PATIENT = {
  id: -1,
  demo: true,
  fullName: 'Maysa Khalil',
  identificationId: '406374189',
  age: 38,
  gender: 'Female',
  phone: '',
  address: '',
  status: 'Active',
  insurer: 'Tamkeen',
  memberId: '1923',
  coPay: 10,
}

/* ---------------------------------------------------------------- Walk-ins */

// The Visit step of the walk-in drawer.
export const VISIT_TYPES = ['New Visit', 'Follow-Up', 'Consultation', 'Procedure', 'Urgent Care']

export const QUEUE_STATUS = {
  WAITING: 'waiting',
  IN_SESSION: 'in-session',
  DONE: 'done',
}

// The reference calendar reads "All Appointments (0)" on an empty grid.
export const SEED_APPOINTMENTS = []

/* ---------------------------------------------------------------- Patients */

// Sample records for the Patients section (UI preview only). Everything here
// is invented. Only the basic fields eMED actually stores are present; names
// and addresses are kept in both languages, as the clinic registers them.
const DR_RAMI = { en: 'Dr. Rami Haddad', ar: 'د. رامي حداد' }
const DR_LINA = { en: 'Dr. Lina Saleh', ar: 'د. لينا صالح' }

/** Providers eMED is integrated with; anything else is External Insurance. */
export const INSURANCE_PROVIDERS = ['Tamkeen', 'WeCare']
export const INSURANCE_TYPES = ['Integrated', 'External', 'None']

// A patient's appointments, past and upcoming, in one list. A completed
// appointment may carry the details of the visit that came out of it.
export const APPOINTMENT_STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'No-Show']

export const PATIENT_DIRECTORY = [
  {
    id: 1,
    name: { en: 'Maysa Khalil', ar: 'ميساء خليل' },
    idNumber: '406374189',
    mobile: '+970 59 214 8830',
    dateOfBirth: '1988-03-14',
    gender: 'Female',
    address: { en: 'Al-Irsal Street, Ramallah', ar: 'شارع الإرسال، رام الله' },
    insurance: { type: 'Integrated', provider: 'Tamkeen', cardNumber: 'TM-418273' },
    appointments: [
      { id: 'a6', date: '2026-10-15', time: '12:00 PM', doctor: DR_LINA, status: 'Scheduled' },
      { id: 'a1', date: '2026-10-02', time: '10:30 AM', doctor: DR_RAMI, status: 'Scheduled' },
      {
        id: 'a2', date: '2026-09-18', time: '09:00 AM', doctor: DR_RAMI, status: 'Completed',
        visit: { type: 'Follow-Up', reason: { en: 'Blood pressure review', ar: 'متابعة ضغط الدم' } },
      },
      {
        id: 'a3', date: '2026-08-02', time: '11:00 AM', doctor: DR_RAMI, status: 'Completed',
        visit: { type: 'New Visit', reason: { en: 'Headache and dizziness', ar: 'صداع ودوخة' } },
      },
      { id: 'a4', date: '2026-06-21', time: '12:30 PM', doctor: DR_LINA, status: 'Cancelled' },
      { id: 'a5', date: '2026-05-10', time: '09:30 AM', doctor: DR_RAMI, status: 'No-Show' },
    ],
  },
  {
    id: 2,
    name: { en: 'Omar Barghouti', ar: 'عمر البرغوثي' },
    idNumber: '852013746',
    mobile: '+970 56 330 1942',
    dateOfBirth: '1975-11-02',
    gender: 'Male',
    address: { en: 'Al-Bireh, Nablus Road', ar: 'البيرة، شارع نابلس' },
    insurance: { type: 'None' },
    appointments: [
      { id: 'a1', date: '2026-10-05', time: '11:15 AM', doctor: DR_LINA, status: 'Scheduled' },
      {
        id: 'a2', date: '2026-09-22', time: '08:45 AM', doctor: DR_LINA, status: 'Completed',
        visit: { type: 'Urgent Care', reason: { en: 'Chest pain', ar: 'ألم في الصدر' } },
      },
      // Completed without recorded visit details: no action is offered.
      { id: 'a3', date: '2026-05-11', time: '10:00 AM', doctor: DR_LINA, status: 'Completed' },
    ],
  },
  {
    id: 3,
    name: { en: 'Rana Awad', ar: 'رنا عوض' },
    idNumber: '937715024',
    mobile: '+970 59 887 4410',
    dateOfBirth: '1996-07-25',
    gender: 'Female',
    address: { en: 'Beitunia, Main Street', ar: 'بيتونيا، الشارع الرئيسي' },
    insurance: { type: 'External' },
    appointments: [
      { id: 'a1', date: '2026-08-14', time: '01:00 PM', doctor: DR_LINA, status: 'Cancelled' },
      {
        id: 'a2', date: '2026-07-30', time: '01:00 PM', doctor: DR_LINA, status: 'Completed',
        visit: { type: 'Procedure', reason: { en: 'Mole removal', ar: 'إزالة شامة' } },
      },
    ],
  },
  {
    id: 4,
    name: { en: 'Yousef Qasem', ar: 'يوسف قاسم' },
    idNumber: '931458207',
    mobile: '+970 59 501 7736',
    dateOfBirth: '2017-01-09',
    gender: 'Male',
    address: { en: 'Ramallah, Al-Tireh', ar: 'رام الله، الطيرة' },
    insurance: { type: 'Integrated', provider: 'WeCare', cardNumber: 'WC-770154' },
    appointments: [
      {
        id: 'a1', date: '2026-09-10', time: '04:00 PM', doctor: DR_RAMI, status: 'Completed',
        visit: { type: 'New Visit', reason: { en: 'Fever and cough', ar: 'حرارة وسعال' } },
      },
    ],
  },
  {
    id: 5,
    name: { en: 'Hiba Nasser', ar: 'هبة ناصر' },
    idNumber: '410962538',
    mobile: '+970 56 772 0154',
    dateOfBirth: '1962-04-30',
    gender: 'Female',
    address: { en: 'Birzeit', ar: 'بيرزيت' },
    insurance: { type: 'None' },
    appointments: [{ id: 'a1', date: '2026-10-01', time: '08:30 AM', doctor: DR_RAMI, status: 'Scheduled' }],
  },
]
