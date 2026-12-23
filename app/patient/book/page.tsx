"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Onboard";
import { api, ApiError } from "@/lib/api";
import { initials } from "@/lib/desk";
import { day, hour, iso } from "@/lib/format";
import type { Slot } from "@/lib/types";
import ds from "@/components/dash/dash.module.css";
import s from "./book.module.css";

type Doctor = {
  id: string;
  first_name: string;
  last_name: string;
  specialty: string | null;
  facility_id: string;
  facility_name: string;
  state: string;
  fee_naira: number;
  slot_minutes: number;
  bio: string | null;
};

const pin = "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4";
const clock = "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z";
const hosp = "M4 21V7l8-4 8 4v14M9 21v-5h6v5";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

function Book({ d, close }: { d: Doctor; close: () => void }) {
  const [today, setToday] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [pick, setPick] = useState("");
  const [reason, setReason] = useState("");
  const [share, setShare] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [login, setLogin] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = iso(new Date());
    setToday(t);
    setDate(t);
  }, []);

  useEffect(() => {
    if (!date) return;
    setSlots(null);
    setPick("");
    api<{ slots: Slot[] }>(`/doctors/${d.id}/slots?date=${date}`)
      .then((r) => setSlots(r.slots ?? []))
      .catch(() => setSlots([]));
  }, [d.id, date]);

  async function book() {
    setBusy(true);
    setError("");
    setLogin(false);
    try {
      await api("/me/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctor_id: d.id,
          starts_at: pick,
          reason: reason.trim(),
          share_records: share,
        }),
      });
      setDone(true);
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401 || err.status === 403) setLogin(true);
      else setError(err.message);
    }
    setBusy(false);
  }

  return (
    <div className={s.scrim} onClick={close}>
      <div className={s.modal} onClick={(e) => e.stopPropagation()}>
        <div className={s.modalHead}>
          <span className={s.avatar}>
            {initials(`${d.first_name} ${d.last_name}`)}
          </span>
          <div>
            <h3>
              Dr. {d.first_name} {d.last_name}
            </h3>
            <p className={s.muted}>
              {d.facility_name}, {naira(d.fee_naira)}
            </p>
          </div>
          <button className={s.close} onClick={close} aria-label="Close">
            ×
          </button>
        </div>

        {done ? (
          <div className={s.success}>
            <b>
              Booked for {day(pick)} at {hour(pick)}
            </b>
            <span>You&apos;ll get a reminder before your visit.</span>
            <div>
              <Link href="/patient/appointments" className={s.btn}>
                See my appointments
              </Link>
            </div>
          </div>
        ) : (
          <>
            <label className={s.field}>
              Day
              <input
                className={s.input}
                type="date"
                value={date}
                min={today}
                onChange={(e) => e.target.value && setDate(e.target.value)}
              />
            </label>
            <div className={s.field}>
              Time
              {!slots && <p className={s.muted}>Loading times...</p>}
              {slots?.length === 0 && (
                <p className={s.muted}>No free times on this day. Try another day.</p>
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
            <label className={s.field}>
              Reason for the visit (optional)
              <textarea
                className={s.input}
                rows={2}
                maxLength={300}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Headaches for two weeks"
              />
            </label>
            <label className={s.check}>
              <input
                type="checkbox"
                checked={share}
                onChange={(e) => setShare(e.target.checked)}
              />
              Let this doctor see my records from other Virelia hospitals
            </label>
            {login && (
              <p className={s.error}>
                Your session has ended. <Link href="/login">Log in again</Link>{" "}
                to book.
              </p>
            )}
            {error && <p className={s.error}>{error}</p>}
            <div className={s.row}>
              <button className={s.ghost} onClick={close}>
                Cancel
              </button>
              <button className={s.btn} disabled={!pick || busy} onClick={book}>
                {busy ? "Booking..." : pick ? `Book ${hour(pick)}` : "Pick a time"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function BookVisit() {
  const [all, setAll] = useState<Doctor[] | null>(null);
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState("All");
  const [state, setState] = useState("All");
  const [fee, setFee] = useState(0);
  const [open, setOpen] = useState<Doctor | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ doctors: Doctor[] }>("/doctors")
      .then((d) => setAll(d.doctors ?? []))
      .catch(() => setError("Can't reach the server. Try again shortly."));
  }, []);

  const list = all ?? [];
  const specs = [...new Set(list.map((d) => d.specialty).filter(Boolean))].sort() as string[];
  const states = [...new Set(list.map((d) => d.state))].sort();
  const t = q.trim().toLowerCase();

  const shown = list.filter(
    (d) =>
      (spec === "All" || d.specialty === spec) &&
      (state === "All" || d.state === state) &&
      (!fee || d.fee_naira <= fee) &&
      (!t ||
        `${d.first_name} ${d.last_name} ${d.facility_name}`
          .toLowerCase()
          .includes(t)),
  );

  return (
    <>
      <div className={ds.head}>
        <div>
          <h1 className={ds.h1}>Book a visit</h1>
          <p className={ds.sub}>
            Find a doctor at any Virelia hospital and pick a time that suits
            you.
          </p>
        </div>
      </div>
      <section>
        <div className={s.bar}>
          <input
            className={s.input}
            placeholder="Doctor or hospital name"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className={s.input}
            value={state}
            onChange={(e) => setState(e.target.value)}
          >
            <option value="All">All states</option>
            {states.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            className={s.input}
            value={fee}
            onChange={(e) => setFee(Number(e.target.value))}
          >
            <option value={0}>Any fee</option>
            {[5000, 10000, 20000, 50000].map((n) => (
              <option key={n} value={n}>
                Up to {naira(n)}
              </option>
            ))}
          </select>
        </div>
        <div className={s.chips}>
          {["All", ...specs].map((x) => (
            <button
              key={x}
              className={`${s.chip} ${spec === x ? s.on : ""}`}
              onClick={() => setSpec(x)}
            >
              {x === "All" ? "All specialties" : x}
            </button>
          ))}
        </div>
      </section>

      {error && <p className={s.note}>{error}</p>}
      {!all && !error && <p className={s.note}>Loading doctors...</p>}
      {all && shown.length === 0 && (
        <p className={s.note}>No doctor matches your search. Try fewer filters.</p>
      )}
      {all && shown.length > 0 && (
        <p className={s.count}>
          {shown.length} {shown.length === 1 ? "doctor" : "doctors"} available
        </p>
      )}

      <section className={s.list}>
        {shown.map((d) => (
          <article key={d.id} className={s.card}>
            <div className={s.top}>
              <span className={s.avatar}>
                {initials(`${d.first_name} ${d.last_name}`)}
              </span>
              <div>
                <h2>
                  Dr. {d.first_name} {d.last_name}
                </h2>
                <span className={s.spec}>{d.specialty ?? "General practice"}</span>
              </div>
            </div>
            {d.bio && <p className={s.bio}>{d.bio}</p>}
            <ul className={s.meta}>
              <li>
                <Icon d={hosp} size={16} />
                <Link href={`/hospitals/${d.facility_id}`}>{d.facility_name}</Link>
              </li>
              <li>
                <Icon d={pin} size={16} />
                {d.state}
              </li>
              <li>
                <Icon d={clock} size={16} />
                {d.slot_minutes}-minute visits
              </li>
            </ul>
            <div className={s.foot}>
              <div className={s.fee}>
                <b>{naira(d.fee_naira)}</b>
                <small>per visit</small>
              </div>
              <button className={s.btn} onClick={() => setOpen(d)}>
                Book a visit
              </button>
            </div>
          </article>
        ))}
      </section>

      {open && <Book d={open} close={() => setOpen(null)} />}
    </>
  );
}