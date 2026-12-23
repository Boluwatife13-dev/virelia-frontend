"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { chart, day as loadDay, forget, visit } from "@/lib/doctor";
import { hour, iso, shift, words } from "@/lib/format";
import { tones, type Appointment } from "@/lib/types";

export default function Appointments() {
  const [date, setDate] = useState("");
  const [list, setList] = useState<Appointment[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => setDate(iso(new Date())), []);

  const load = useCallback(() => {
    if (!date) return;
    setList(null);
    setError("");
    loadDay(date, true)
      .then((l) =>
        setList(l.sort((a, b) => a.starts_at.localeCompare(b.starts_at))),
      )
      .catch((e: Error) => setError(e.message));
  }, [date]);

  useEffect(load, [load]);

  function move(n: number) {
    setDate(iso(shift(n, new Date(`${date}T12:00`))));
  }

  async function complete(id: string) {
    setError("");
    try {
      await api(`/doctor/appointments/${id}/complete`, {
        method: "POST",
        body: "{}",
      });
      forget();
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const label = date
    ? new Date(`${date}T12:00`).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Appointments</h1>
          <p className={s.sub}>{label}</p>
        </div>
        <div className={s.btns}>
          <button className={s.ghost} onClick={() => move(-1)}>
            ← Previous
          </button>
          <button className={s.ghost} onClick={() => setDate(iso(new Date()))}>
            Today
          </button>
          <button className={s.ghost} onClick={() => move(1)}>
            Next →
          </button>
          <input
            className={`${s.input} ${s.dateInput}`}
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No visits on this day.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((a) => (
          <div key={a.id} className={`${s.item} ${s.apptRow}`}>
            <div className={s.timeBox}>
              <b>{hour(a.starts_at)}</b>
              <small>{hour(a.ends_at ?? a.starts_at)}</small>
            </div>
            <div className={s.grow}>
              <div className={s.row}>
                <p className={s.title}>{a.patient_name}</p>
                <span className={`${s.badge} ${s[tones[a.status]] ?? ""}`}>
                  {words(a.status)}
                </span>
              </div>
              <p className={s.muted}>
                {a.network_id}
                {a.reason ? `, ${a.reason}` : ""}
              </p>
              <div className={s.btns}>
                {["booked", "checked_in"].includes(a.status) && (
                  <Link href={visit(a)} className={s.btnSm}>
                    Open visit
                  </Link>
                )}
                <Link href={chart(a)} className={s.ghost}>
                  Patient chart
                </Link>
                {["booked", "checked_in"].includes(a.status) && (
                  <button className={s.ghost} onClick={() => complete(a.id)}>
                    Mark complete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}