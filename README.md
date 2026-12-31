# eMED — Interactive Onboarding Prototype

A standalone frontend prototype that reconstructs the eMED healthcare-management screens from
the supplied reference screenshots and layers an adaptive, in-product onboarding experience over them.

No backend. All data is mock, in-memory state. Every mutation is a **simulated** action and is
labelled as such in the UI (a "Prototype" toast appears after each one).

**The prototype starts empty**, exactly like a freshly registered facility: one user (the
administrator), no doctors, no patients, no appointments. Everything appears only as it is added,
and the four empty states are transcribed from captures of a brand-new account:

| Screen | Empty state |
| --- | --- |
| Users | the administrator alone — Sadeil Yassin, "Total 1 users" |
| Doctors | filters and headers kept, tray mark, "No data" |
| Dashboard | the whole body replaced by a document mark and "No data found" |
| New Walk-in | "No doctors available" on the Doctor step |

**Your work persists.** Anything you add — doctors, schedules, users, patients, appointments,
queue entries — is saved to `localStorage` under `emed.app.v1` and survives a refresh. The
**welcome screen is offered on every load**, so the tour is always one click away and a refresh
replays it from step 1 without touching your data.

To get back to the brand-new account, the help menu in the top bar has **Reset to a new
facility**, which clears the saved work and reloads.

---

## Install and run

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints (default <http://localhost:5173>). Desktop widths are the target —
the references were captured at roughly 1530 CSS px.

A production build is also verified:

```bash
npm run build
```

---

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · React Router 6 · lucide-react

## Project structure

```
src/
  main.jsx                      BrowserRouter > LanguageProvider > AppStoreProvider > App
  App.jsx                       routes + <TourLayer/>
  index.css                     Tailwind layers, .emed-field / .emed-label primitives
  data/mockData.js              seed shapes; the facility itself starts empty
  lib/schedule.js               slot generation from working hours + booking rules
  i18n/                         LanguageProvider, en.js, ar.js (English + Arabic/RTL)
  store/AppStore.jsx            users, doctors, patients, queues, derived stats, persistence
  components/
    layout/  AppLayout, Sidebar, Topbar, ActionBar, QuickActions
    walkin/  WalkInDrawer.jsx (the three-step New Walk-in drawer)
    ui/      Primitives.jsx, EmptyState.jsx
  pages/
    Dashboard.jsx  Users.jsx  UserAdd.jsx  Appointments.jsx  AppointmentAdd.jsx
    Doctors.jsx    DoctorAdd.jsx  DoctorDetails.jsx  Placeholder.jsx
  onboarding/
    OnboardingProvider.jsx      the controller: ordered stops, routing, persistence
    steps.js                    the ordered tour, rebuilt from live state
    setupTasks.js               the setup checklist, derived from live state
    TourLayer.jsx               welcome / tour / completion / off-track / checklist
    SetupChecklist.jsx          the dismissible setup panel
    Spotlight.jsx               four dim panels + ring (target stays clickable)
    TourTooltip.jsx             anchored tooltip, avoids covering its own target
    useTourTarget.js            waits for mount, scrolls into view, tracks the rect
```

## Reconstructed screens

| Route | Reference |
| --- | --- |
| `/dashboard` | Dashboard |
| `/users` | Users list |
| `/users/add` | Add User |
| `/doctors` | Doctors list |
| `/doctors/add` | Add Doctor |
| `/doctors/:id?tab=basic-information` | Doctor Details — Basic Information |
| `/doctors/:id?tab=working-hours` | Doctor Details — Working Hours |
| `/doctors/:id?tab=working-hours&edit=1` | Working Hours editor + booking rules |
| `/doctors/:id?addUser=1` | Add User For Doctor modal |
| `/appointments` | Appointments calendar |
| `/appointments/add` | Add Appointment |

Modal and editor states live in the URL, which is how the tour reaches them: step 6's route
carries `edit=1`, so advancing to it opens the working-hours editor. Nothing is saved — Cancel
closes it untouched.

Sidebar destinations that were never shown (Appointments, Pharmacy, Laboratory, Radiology,
Laboratory Tests Results, Financial Claims, Add New Visit) render an explicit
"not in the reference screenshots" placeholder rather than invented UI.

---

## Onboarding

Onboarding is split in two, because a product tour and a setup process are not the same job.

### 1. The guided tour

**One ordered journey with one running step count.** The order follows how a facility is actually
set up rather than the order of the sidebar:

| # | Page | What it says |
| --- | --- | --- |
| 1 | Users | staff accounts, and where doctor logins show up |
| 2 | Doctors | adding a doctor is only half — hours make them bookable |
| 3 | Doctor details | a profile is not a login |
| 4 | Doctor details | Working Hours is the half that matters |
| 5 | Working Hours | the ticked days are what generate slots |
| 6 | Working Hours editor | visit period sizes each slot; overlap caps patients per slot |
| 7 | Appointments | click any free cell to book that exact time |
| 8 | Add Appointment | times come from the doctor's hours, and why the list can be empty |
| 9 | Dashboard | appointment vs walk-in |
| 10 | Dashboard | where the queue and Expected Today come from |

The last two run in that order deliberately: first *how* a patient gets in, then *where* they
land. The queue card is the pay-off for everything configured earlier, so the tour closes on it.

**The count is honest.** Stops whose data does not exist are dropped *before* numbering, so a
brand-new facility runs **5 steps**, not 10 with five dead ends — the four doctor stops and the
queue-card stop simply are not there, and step 9 becomes the last one. Nothing ever reads "Step 1 of 1".

**Add Doctor and Add User have no stop** — their fields explain themselves.

The tour drives the router, so Next walks pages for you and Back walks them in reverse. Leaving
the route yourself pauses it with *Pick it back up* rather than dragging you back. **Tour this
page** in the help menu jumps the journey to whichever stop belongs to the screen you are on, so
the numbering stays continuous however you enter it.

Everything is written in **English and Arabic**, including the tour copy, and the spotlight
mirrors in RTL.

### 2. Setup checklist

The work itself lives in a small, dismissible panel rather than in the tour, so nobody has to
complete a task to finish reading. It derives entirely from live state and ticks itself off:

- **Add your doctors** — done once any exist
- **Set working hours** — done when every active doctor has at least one working day
- **Give doctors system access** *(optional)* — done when every active doctor has a login
- **Add your staff** *(optional)* — done once a non-admin, non-doctor user exists

Each incomplete row carries a link to the right place for the specific record that needs it
("Set up Dr. Nour Saleh"), computed from state — no hardcoded names or IDs. The panel disappears
entirely once everything is done, and the help menu in the top bar reopens it.

### What makes it adaptive

- **Copy reads live state.** The Dashboard stop says whether anything is waiting or booked; the
  account stop rewrites itself depending on whether that doctor can already sign in; the hours
  stop names the doctors who still cannot be booked. Nothing is hardcoded.
- **Stops appear and disappear with state**, and the total renumbers with them. The Doctors
  page says "start with a doctor" when the list is empty and something different once it is not.
- **The doctor stops read the doctor you opened**, so the account note matches that record rather
  than a doctor the tour picked earlier.
- **"On shift today" is derived**, not stored: a doctor reaches the Dashboard once their working
  hours actually cover today's weekday. Adding a doctor shows "No doctors on shift today"; saving
  their hours makes the live queue card appear.
- **Nothing is created.** No demo data, no auto-opened forms, no auto-submitted records. The tour
  only ever reads.

### Controls

Back · Next · Skip on every stop; Escape leaves from anywhere; `←`/`→`/Enter work while the
tooltip has focus. Progress, the pinned doctor and the checklist's dismissed state persist under
`emed.onboarding.v2` and survive a refresh. Wandering off mid-tour pauses it with *Pick it back
up* rather than dragging the administrator back. Completion is a short card that hands off to the
checklist; it never reappears on its own. The help button in the top bar reopens either half.

The tooltip positioner rejects any placement that would cover the element it is pointing at,
falling back to the least-overlapping one only when nothing else fits.

---

## Appointments

**Two entry points, one form.** The **New Appointment** button in the action bar opens
`/appointments/add` empty. Clicking any free cell on the calendar opens the same page with
`?start=<ISO>&doctorId=<id>`, which prefills the doctor and date, and preselects the time —
but only after checking that a slot at or after the clicked moment is genuinely open. A clicked
10:34 resolves to the real 10:45 boundary; if nothing is open, no time is selected.

**Slots are computed, never assumed.** `src/lib/schedule.js` builds the list from the selected
doctor's own record:

- working day enabled for that weekday, and its start/end times
- `visitPeriod` sets the slot length (15 min → 08:00–17:00 yields 36 slots)
- `advanceBookingLimit` rejects dates too far ahead
- `pauseSchedules` block covered dates
- `allowOverlap` / `maxPatientsPerSlot` decide when a slot is full; a slot with one of two
  places taken still offers "1 place left"

When no slot can be offered the form says why — "does not work on Sundays", "only accepts
bookings up to 1 day ahead", "is fully booked on that date", "that date is in the past" —
rather than showing an empty picker. Before a doctor and date are chosen it shows the
reference's own text: *Please select a doctor and date first*.

**Consultation Type is dependent.** It lists only what the chosen doctor supports, from the
`Supports Onsite` / `Supports Online` flags on their profile, and says so when only one applies.

---

## Conditional doctor-account behaviour

This is the distinction the tour is built to teach, and the UI enforces it:

| Doctor | Basic Information | Header button |
| --- | --- | --- |
| Has a login account (e.g. 108 Sadeil Yassen) | shows a **Username** row | **Change Password** |
| No login account (e.g. 109 Sadeil Atta) | no Username row | **Add User For Doctor** |

Submitting *Add User For Doctor* adds the credentials to the doctor, flips the header button to
*Change Password*, and adds a row to the Users list with the **Doctor** role. Both modals are
guarded so a stale URL cannot open the wrong one.

---

## Assumptions and gaps

Things below the fold or never captured. Each was filled with a pattern already visible elsewhere
in the references, or left out.

**Filled in from existing patterns**

1. **`/users/add` below the password checklist** — added **Confirm Password** (same control as the
   Add User For Doctor modal) and a required **Role** select. Role is inferred because the Users
   table has a Role column with no other place to set it. The Cancel/Save pair matches Add Doctor.
2. **Add Doctor, bottom section** — Consultation Types and Fees were legible in the zoomed-out
   capture; field types (Yes/No radios, fee text input) follow the rest of the form.
3. **Doctor Details, second card** — the capture cuts off a second card below Basic Information.
   Rendered as **Consultation & Fees** using the same two-column label/value layout. Its title and
   exact fields are unverified.
4. **Working Hours editor, bottom** — Maximum Patients Per Slot was partly cut off; seeded as `2`
   and disabled when overlapping booking is set to No.
5. **Add Pause Schedule modal** — never captured. Built as From / To / Reason in the standard modal
   shell. Optional throughout the tour.
6. **Change Password modal** — never captured. Built as Password + Confirm Password reusing the
   same checklist.
7. **Doctors table Actions column** — cut off horizontally in the reference too; the table scrolls
   horizontally the same way.
8. **Dashboard card order** — the dashboard lists Yasin, Mohammad, Mustafa, which differs from the
   Doctors table order, so a `dutyOrder` field reproduces it.
9. **Quick-action overflow arrow** — present in the zoomed captures, absent at full width, so it is
   shown only below 1536px.
10. **Walk-in drawer footer** — only the Visit step's footer (Back · Cancel · Add to Queue) was
    captured, so steps 1 and 2 advance by selection alone, as the captures imply.
11. **Walk-in room numbers** — the walk-in doctor list reads Room 97 / 98 / 107 where the earlier
    Doctors captures were ambiguous, so the seed data now uses those numbers throughout.
12. **"No schedule" doctors** — Sadeil Atta is disabled in the walk-in list, so her seed record has
    no enabled working days. That is also why her Working Hours tab is empty.

**Deliberately not built**

- **New-patient registration** — *Create New Patient* has no captured screen, so the drawer
  explains the hand-off instead of inventing a form. Existing patients can be searched and picked.
- **Downstream clinical actions** — the queue card reproduces only what the reference shows: the
  Call action and the remove control. Nothing beyond that is invented.
- **Editing patient contact details** — the *Edit* links beside Phone and Address are present as
  captured, but they report that the target screen is outside the reference set.
10. **Calendar hour rows** — the reference spaces hour labels about 144px apart, so each hour is a
    144px block subdivided into four invisible 15-minute hit areas. Only the hour lines are drawn,
    matching the capture, while still allowing a quarter-hour slot to be clicked.
11. **Patients** — no patient list was ever captured. The Registered Patient dropdown is seeded
    with the names already visible in the dashboard's Needs Attention feed (Sarah Johnson,
    Michael Chen, Omar Nasser) plus two more.
12. **Consultation types** — taken from the calendar legend, which shows exactly *In-Clinic* and
    *Online*.

**Deliberate deviations**

- The reference Doctor Details shows ID Type as `Passpprt`. Reproduced as **Passport**, treating it
  as a typo in their record rather than a UI detail worth copying.
- The Dashboard chip reads **6 Doctors**, not 5. It is derived (`active doctors`), and the seed set
  gained Sadeil Atta from the Add User For Doctor screenshot. The derivation matches the reference;
  only the dataset is larger.
- Long doctor names wrap to two lines on the dashboard cards rather than truncating with an
  ellipsis, which would hide part of a person's name.

**Patient registration is the one real gap.** No capture of the registration screen was ever
supplied, so neither the Add Appointment form nor the walk-in drawer invents those fields. On a
brand-new facility that means there is no way to create a patient, and therefore no way to
complete a booking or admit a walk-in. Both screens say so plainly and disable their submit
button rather than failing silently. **A screenshot of the patient registration screen would
close this.**

**New Patient** — no registration screenshot was supplied, so those fields are **not invented**.
Selecting *New Patient* replaces the Patient dropdown with a short note saying the fields were not
part of the references, and Save is disabled while it is selected (with a tooltip explaining why)
rather than offering a button that cannot work. Everything else on the form stays explorable.

**Not built** — Today's Queue, Pharmacy, Laboratory, Radiology, Laboratory Tests Results,
Financial Claims, Add New Visit, patient search, notifications, the Arabic locale, the calendar's
list-view columns beyond a plain table, and the edit (pencil) actions on Users rows and Basic
Information. These were never shown.

## Verification performed

The redesigned experience was walked end to end as a first-time administrator, on both the dev
server and the production build.

**Tour** — walked end to end in both languages. With a configured facility it ran all ten steps
in order, each navigating to the right route, every stop in-viewport and none covering its own
spotlight, finishing on the completion card. Back walked the pages in reverse (3 → 2 → 1) and
step 1 correctly has no Back button. On a brand-new facility the same run produced **5 steps**,
numbered 1–5 with no gaps. Add Doctor and Add User correctly have no stop.

**Adaptivity** — re-running the tour after completing setup produced different copy at every
adaptive point: a different doctor was selected, the account stop switched to the *Change
Password* wording, and the hours stop switched from naming the doctor who could not be booked to
confirming that all of them can.

**Checklist** — it moved 2/4 → 3/4 on its own after real working hours were saved through the
normal editor, its per-doctor links resolved to the right records, hiding it persisted, the help
menu restored it, and it disappeared entirely once the last task was finished (with the menu item
correctly disabling to "Setup complete").

Walking the whole thing leaves the seed data untouched: no demo queue entries, no auto-created
users, doctors, accounts or appointments. The production build reports no runtime errors.
