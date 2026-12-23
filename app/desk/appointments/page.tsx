"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { deskDay } from "@/lib/desk";
import { hour, iso, shift, words } from "@/lib/format";
import { tones, type Appointment } from "@/lib/types";

const views = [
  ["all", "All"],
  ["booked", "To arrive"],
  ["checked_in", "Checked in"],
  ["completed", "Done"],
];

export default function Appointments() {
  const [date, setDate] = useState("");
  const [list, setList] = useState<Appointment[] | null>(null);
  const [view, setView] = useState("all");
  const [sure, setSure] = useState("");
  const [error, setError] = useState("");

  useEffect(() => setDate(iso(new Date())), []);

  const load = useCallback(() => {
    if (!date) return;
    setError("");
    deskDay(date)
      .then(setList)
      .catch((e: Error) => setError(e.message));
  }, [date]);

  useEffect(() => {
    setList(null);
    load();
  }, [load]);

  async function act(id: string, what: string) {
    setError("");
    setSure("");
    try {
      await api(`/appointments/${id}/${what}`, {
        method: "POST",
        body: JSON.stringify({ reason: "Cancelled at the front desk" }),
      });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = (list ?? []).filter((a) => view === "all" || a.status === view);
  const label = date
    ? new Date(`${date}T12:00`).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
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
          <button
            className={s.ghost}
            onClick={() => setDate(iso(shift(-1, new Date(`${date}T12:00`))))}
          >
            ← Previous
          </button>
          <button className={s.ghost} onClick={() => setDate(iso(new Date()))}>
            Today
          </button>
          <button
            className={s.ghost}
            onClick={() => setDate(iso(shift(1, new Date(`${date}T12:00`))))}
          >
            Next →
          </button>
          <input
            className={`${s.input} ${s.dateInput}`}
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
          <Link href="/desk/book" className={s.btn}>
            Book a visit
          </Link>
        </div>
      </div>

      <div className={s.tabs}>
        {views.map(([k, l]) => (
          <button
            key={k}
            className={`${s.tab} ${view === k ? s.tabOn : ""}`}
            onClick={() => setView(k)}
          >
            {l}{" "}
            {list && (
              <span className={s.count}>
                {k === "all"
                  ? list.length
                  : list.filter((a) => a.status === k).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && shown.length === 0 && (
        <div className={s.empty}>Nothing to show here.</div>
      )}

      <div className={s.list}>
        {shown.map((a) => (
          <div key={a.id} className={`${s.item} ${s.apptRow}`}>
            <div className={s.timeBox}>
              <b>{hour(a.starts_at)}</b>
              <small>{a.ends_at ? hour(a.ends_at) : ""}</small>
            </div>
            <div className={s.grow}>
              <div className={s.row}>
                <p className={s.title}>{a.patient_name}</p>
                <span className={`${s.badge} ${s[tones[a.status]] ?? ""}`}>
                  {words(a.status)}
                </span>
              </div>
              <p className={s.muted}>
                {a.network_id}, with {a.doctor_name}
                {a.reason ? `, ${a.reason}` : ""}
              </p>
              {a.status === "booked" && (
                <div className={s.btns}>
                  <button
                    className={s.btnSm}
                    onClick={() => act(a.id, "check-in")}
                  >
                    Check in
                  </button>
                  <button
                    className={s.ghost}
                    onClick={() => act(a.id, "no-show")}
                  >
                    No-show
                  </button>
                  {sure === a.id ? (
                    <button
                      className={s.ghost}
                      onClick={() => act(a.id, "cancel")}
                    >
                      Yes, cancel it
                    </button>
                  ) : (
                    <button className={s.ghost} onClick={() => setSure(a.id)}>
                      Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}