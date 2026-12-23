export type Appointment = {
  id: string;
  patient_id?: string;
  patient_name?: string;
  network_id?: string;
  doctor_name: string;
  facility_name: string;
  starts_at: string;
  ends_at?: string;
  status: string;
  reason: string | null;
};

export type Drug = {
  drug_name: string;
  dose: string;
  frequency: string;
  duration_days: number;
  instructions: string | null;
};

export type Prescription = {
  id: string;
  status: string;
  doctor_name: string;
  hospital: string;
  notes: string | null;
  ends_on: string;
  created_at: string;
  items: Drug[];
};

export type Lab = {
  id: string;
  doctor_name: string;
  hospital: string;
  test_name: string;
  urgency: string;
  status: string;
  summary: string | null;
  values: Record<string, unknown> | null;
  abnormal: boolean | null;
  created_at: string;
};

export type HealthRecord = {
  id: string;
  facility_name: string;
  author_name: string;
  kind: string;
  data: { [key: string]: unknown };
  version: number;
  created_at: string;
};

export const tones: { [status: string]: string } = {
  booked: "green",
  checked_in: "green",
  active: "green",
  resulted: "green",
  dispensed: "green",
  ordered: "amber",
  collected: "amber",
  no_show: "amber",
  sent: "green",
  accepted: "green",
  approved: "green",
  awaiting_consent: "amber",
  awaiting_sender: "amber",
  awaiting_holder: "amber",
  cancelled: "red",
  declined: "red",
};

export type PatientFile = {
  id: string;
  title: string;
  doc_type: string;
  source: string;
  hospital: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
};

export type Referral = {
  id: string;
  status: string;
  doctor_name: string;
  from_hospital: string;
  to_hospital: string;
  specialty: string;
  urgency: string;
  reason: string;
  question: string | null;
  share_records: boolean;
  respond_by: string | null;
  decline_reason: string | null;
  created_at: string;
};

export type Transfer = {
  id: string;
  status: string;
  from_hospital: string;
  to_hospital: string;
  respond_by: string | null;
  decline_reason: string | null;
  created_at: string;
};

export type ChildLink = {
  id: string;
  network_id: string;
  first_name: string;
  last_name: string;
  relationship: string;
  verified: boolean;
  expires_at: string;
};

export type Message = {
  id: string;
  from: string;
  body: string;
  created_at: string;
  read_at: string | null;
};

export type Notice = {
  id: string;
  kind: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

export type Allergy = {
  id: string;
  substance: string;
  reaction: string | null;
  severity: string;
};

export type Vaccine = {
  id: string;
  vaccine: string;
  dose_number: number;
  given_on: string;
  batch_no: string | null;
  next_due: string | null;
  hospital: string;
};

export type TimeOff = {
  id: string;
  starts_on: string;
  ends_on: string;
  reason: string | null;
};

export type Hours = { weekday: number; starts: string; ends: string };

export type DoctorCard = {
  id: string;
  first_name: string;
  last_name: string;
  specialty: string | null;
  facility_name: string;
  fee_naira: number;
  slot_minutes: number;
  bio: string | null;
};

export type Hospital = { id: string; name: string };

export type DeskPatient = {
  id: string;
  network_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  sex: string;
  phone: string | null;
  has_login: boolean;
};

export type LabOrder = Lab & {
  patient_name: string;
  network_id: string;
  notes: string | null;
};

export type Slot = { starts_at: string; ends_at: string };

export type Consent = {
  id: string;
  status: string;
  patient_name: string;
  network_id: string;
  from_hospital: string;
  to_hospital: string;
  specialty?: string;
  reason?: string;
  created_at: string;
};