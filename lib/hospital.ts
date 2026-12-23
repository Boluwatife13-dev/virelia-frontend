export type Member = {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  status: string;
  licence_number: string | null;
  specialty: string | null;
};

export type HReferral = {
  id: string;
  status: string;
  patient_name: string;
  network_id: string;
  doctor_name: string;
  from_hospital: string;
  to_hospital: string;
  specialty: string;
  urgency: string;
  reason: string;
  question: string | null;
  share_records: boolean;
  respond_by: string | null;
  created_at: string;
};

export type HTransfer = {
  id: string;
  status: string;
  patient_name: string;
  network_id: string;
  from_hospital: string;
  to_hospital: string;
  respond_by: string | null;
  created_at: string;
};

export type Dispute = {
  id: string;
  entry_kind: string;
  patient_name: string;
  network_id: string;
  reason: string;
  status: string;
  response: string | null;
  created_at: string;
  handled_at: string | null;
};

export type Rating = {
  doctor_id: string;
  name: string;
  average: number;
  count: number;
};

export type Profile = {
  name: string;
  type: string;
  facility_code: string | null;
  licence_number: string;
  licence_expires_at: string;
  state: string;
  address: string;
  email: string;
  phone: string;
  director_name: string | null;
  director_phone: string | null;
  status: string;
};

export const roles: Record<string, string> = {
  doctor: "Doctor",
  front_desk: "Front desk",
  hospital_admin: "Hospital admin",
};

export function stars(n: number) {
  const full = Math.round(n);
  return "★".repeat(full) + "☆".repeat(5 - full);
}