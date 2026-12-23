"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { query } from "@/lib/desk";
import { day, hour, iso } from "@/lib/format";
import type { DoctorCard, Slot } from "@/lib/types";

export default function Book() {
  const [nid, setNid] = useState("");
  const [name, setName] = useState("");
  const [doctors, setDoctors] = useState<DoctorCard[]>([]);
  const [doc, setDoc] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [pick, setPick] = useState("");
  const [reason, setReason] = useState("");
  const [share, setShare] = useState(true);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const q = query();
    setNid(q.get("nid") ?? "");
    setName(q.get("name") ?? "");
    setDate(iso(new Date()));
    api<{ doctors: DoctorCard[] }>("/doctors")
      .then((d) => {
        setDoctors(d.doctors ?? []);
        if (d.doctors?.[0]) setDoc(d.doctors[0].id);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!doc || !date) return;
    setSlots(null);
    setPick("");
    api<{ slots: Slot[] }>(`/doctors/${doc}/slots?date=${date}`)
      .then((d) => setSlots(d.slots ?? []))
      .catch(() => setSlots([]));
  }, [doc, date]);

  async function book(e: FormEvent) {
    e.preventDefault();
    if (!pick) {
      setError("Choose a time first.");
      return;
    }
    setBusy(true);
    setError("");
    setOk("");
    try {
      await api("/appointments", {
        method: "POST",
        body: JSON.stringify({
          patient_network_id: nid.trim().toUpperCase(),
          doctor_id: doc,
          starts_at: pick,
          reason,
          share_records: share,
        }),
      });
      setOk(`Booked for ${hour(pick)}. The patient will get a reminder.`);
      setSlots((l) => (l ?? []).filter((x) => x.starts_at !== pick));
      setPick("");
      setReason("");
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  const chosen = doctors.find((d) => d.id === doc);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Book a visit</h1>
          <p className={s.sub}>
            {name ? `For ${name}` : "Book a doctor for a patient at the desk."}
          </p>
        </div>
        <Link href="/desk/patients" className={s.ghost}>
          Find a patient
        </Link>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      <form className={s.visitGrid} onSubmit={book}>
        <div className={`${s.card} ${s.form}`}>
          <div className={s.grid2}>
            <label className={s.field}>
              Patient network ID
              <input
                className={s.input}
                value={nid}
                onChange={(e) => setNid(e.target.value)}
                required
              />
            </label>
            <label className={s.field}>
              Doctor
              <select
                className={s.input}
                value={doc}
                onChange={(e) => setDoc(e.target.value)}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.first_name} {d.last_name}
                    {d.specialty ? `, ${d.specialty}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              Day
              <input
                className={s.input}
                type="date"
                value={date}
                min={iso(new Date())}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className={s.field}>
              Reason (optional)
              <input
                className={s.input}
                value={reason}
                maxLength={300}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
          </div>

          <div>
            <p className={s.field}>Free times</p>
            {!slots && <p className={s.muted}>Loading times...</p>}
            {slots?.length === 0 && (
              <p className={s.muted}>
                No free times on this day. Try another day.
              </p>
            )}
            <div className={s.slots}>
              {(slots ?? []).map((t) => (
                <button
                  type="button"
                  key={t.starts_at}
                  className={`${s.slot} ${pick === t.starts_at ? s.slotOn : ""}`}
                  onClick={() => setPick(t.starts_at)}
                >
                  {hour(t.starts_at)}
                </button>
              ))}
            </div>
          </div>

          <label className={s.muted}>
            <input
              type="checkbox"
              checked={share}
              onChange={(e) => setShare(e.target.checked)}
            />{" "}
            Let the doctor see the patient&apos;s records for this visit
          </label>

          <div>
            <button className={s.btn} disabled={busy || !pick}>
              {busy ? "Booking..." : "Book this visit"}
            </button>
          </div>
        </div>

        <aside className={s.card}>
          <div className={s.cardHead}>
            <h2>Summary</h2>
          </div>
          <dl className={s.kv}>
            <div>
              <dt>Patient</dt>
              <dd>{name || nid || "Not chosen"}</dd>
            </div>
            <div>
              <dt>Doctor</dt>
              <dd>
                {chosen
                  ? `Dr. ${chosen.first_name} ${chosen.last_name}`
                  : "Not chosen"}
              </dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{pick ? `${day(pick)}, ${hour(pick)}` : "Not chosen"}</dd>
            </div>
            <div>
              <dt>Fee</dt>
              <dd>{chosen ? `₦${chosen.fee_naira.toLocaleString()}` : "–"}</dd>
            </div>
          </dl>
        </aside>
      </form>
    </>
  );
}