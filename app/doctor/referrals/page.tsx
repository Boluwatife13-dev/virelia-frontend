"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, words } from "@/lib/format";
import { tones, type Hospital, type Referral } from "@/lib/types";

const canCancel = ["awaiting_consent", "awaiting_sender"];

export default function Referrals() {
  const [list, setList] = useState<
    (Referral & { patient_name?: string; network_id?: string })[] | null
  >(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ referrals: Referral[] }>("/doctor/referrals")
      .then((d) => setList(d.referrals ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
    api<{ hospitals: Hospital[] }>("/facilities")
      .then((d) => setHospitals(d.hospitals ?? []))
      .catch(() => null);
  }, [load]);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      if (String(v).trim()) body[k] = String(v).trim();
    });
    setBusy(true);
    setOk("");
    setError("");
    try {
      await api("/doctor/referrals", {
        method: "POST",
        body: JSON.stringify(body),
      });
      form.reset();
      setOpen(false);
      setOk("Referral sent. It now waits for the patient's consent.");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  async function cancel(id: string) {
    setError("");
    try {
      await api(`/doctor/referrals/${id}/cancel`, {
        method: "POST",
        body: "{}",
      });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Referrals</h1>
          <p className={s.sub}>
            Send a patient to a specialist at another hospital.
          </p>
        </div>
        <button className={s.btn} onClick={() => setOpen(!open)}>
          {open ? "Close" : "New referral"}
        </button>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      {open && (
        <form className={`${s.card} ${s.form}`} onSubmit={create}>
          <div className={s.grid2}>
            <label className={s.field}>
              Patient network ID
              <input className={s.input} name="patient_network_id" required />
            </label>
            <label className={s.field}>
              Refer to
              <select className={s.input} name="to_facility_id" required>
                <option value="">Choose a hospital</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              Specialty
              <input
                className={s.input}
                name="specialty"
                placeholder="Cardiology"
                required
              />
            </label>
            <label className={s.field}>
              Urgency
              <select className={s.input} name="urgency">
                <option value="routine">Routine</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </div>
          <label className={s.field}>
            Reason
            <textarea className={s.input} name="reason" rows={2} required />
          </label>
          <label className={s.field}>
            Question for the specialist (optional)
            <textarea className={s.input} name="question" rows={2} />
          </label>
          <div>
            <button className={s.btn} disabled={busy}>
              {busy ? "Sending..." : "Send referral"}
            </button>
          </div>
        </form>
      )}

      <p />
      {!list && !error && <p className={s.muted}>Loading referrals...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>You have not referred anyone yet.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((r) => (
          <div key={r.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>
                {r.patient_name} to {r.to_hospital}
              </p>
              <span className={`${s.badge} ${s[tones[r.status]] ?? ""}`}>
                {words(r.status)}
              </span>
            </div>
            <p className={s.muted}>
              {r.specialty}
              {r.urgency === "urgent" ? ", urgent" : ""}, {day(r.created_at)}
              <br />
              Reason: {r.reason}
              {r.decline_reason && (
                <>
                  <br />
                  Declined: {r.decline_reason}
                </>
              )}
            </p>
            {canCancel.includes(r.status) && (
              <div>
                <button className={s.ghost} onClick={() => cancel(r.id)}>
                  Cancel referral
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}