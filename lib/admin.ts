import { api } from "@/lib/api";

export type Facility = {
  id: string;
  name: string;
  type: string;
  licence_number: string;
  licence_expires_at: string;
  state: string;
  address: string;
  email: string;
  phone: string;
  admin_first_name: string;
  admin_last_name: string;
  admin_email: string;
  facility_code: string | null;
  director_name: string | null;
  director_phone: string | null;
  status: string;
  rejection_reason: string | null;
  check_note: string | null;
  created_at: string;
};

export type Doc = {
  id: string;
  kind: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type Network = {
  hospitals: number;
  pending: number;
  suspended: number;
  patients: number;
  online_patients: number;
  doctors: number;
  appointments_30d: number;
  open_referrals: number;
  open_transfers: number;
};

export type HospitalStat = {
  id: string;
  name: string;
  state: string;
  status: string;
  staff: number;
  doctors: number;
  patients: number;
  appointments_30d: number;
  referrals_sent: number;
  referrals_received: number;
  transfers_requested: number;
  transfers_received: number;
  avg_referral_reply_hours: number | null;
  avg_transfer_reply_hours: number | null;
};

export type Account = {
  id: string;
  email: string;
  phone: string;
  role: string;
  hospital: string | null;
  status: string;
  email_verified: boolean;
  two_factor: boolean;
  created_at: string;
};

export type AuditRow = {
  id: number;
  actor_id: string | null;
  actor_role: string | null;
  facility_id: string | null;
  action: string;
  patient_id: string | null;
  target_id: string | null;
  details: Record<string, unknown> | null;
  ip: string | null;
  created_at: string;
};

export const shades: Record<string, string> = {
  pending: "amber",
  checked: "amber",
  approved: "green",
  active: "green",
  rejected: "red",
  suspended: "red",
};

export const kinds: Record<string, string> = {
  hospital: "Hospital",
  clinic: "Clinic",
  primary_health_centre: "Primary health centre",
};

export function post(path: string, body: object = {}) {
  return api<{ message?: string }>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function hours(v: number | null) {
  return v === null ? "–" : `${v} h`;
}

export function isId(v: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    v.trim(),
  );
}