"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, hour, words } from "@/lib/format";
import { tones, type Appointment } from "@/lib/types";

const open = ["booked", "checked_in"];

export default function Appointments() {
  const [list, setList] = useState<Appointment[] | null>(null);
  const [tab, setTab] = useState("upcoming");
  const [sure, setSure] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ appointments: Appointment[] }>("/me/appointments")
      .then((d) => setList(d.appointments ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function cancel(id: string) {
    setError("");
    try {
      await api(`/me/appointments/${id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: "Cancelled by patient" }),
      });
      setSure("");
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = (list ?? [])
    .filter((a) => (tab === "upcoming") === open.includes(a.status))
    .sort((a, b) =>
      tab === "upcoming"
        ? a.starts_at.localeCompare(b.starts_at)
        : b.starts_at.localeCompare(a.starts_at),
    );

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Appointments</h1>
          <p className={s.sub}>Your visits across every Virelia hospital.</p>
        </div>
        <Link href="/patient/book" className={s.btn}>
          Book a visit
        </Link>
      </div>

      <div className={s.tabs}>
        {["upcoming", "past"].map((t) => (
          <button
            key={t}
            className={`${s.tab} ${tab === t ? s.tabOn : ""}`}
            onClick={() => setTab(t)}
          >
            {t === "upcoming" ? "Upcoming" : "Past"}
          </button>
        ))}
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading appointments...</p>}
      {list && shown.length === 0 && (
        <div className={s.empty}>
          No {tab} appointments. <Link href="/hospitals">Find a hospital</Link>
        </div>
      )}

      <div className={s.list}>
        {shown.map((a) => (
          <div key={a.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{a.doctor_name}</p>
              <span className={`${s.badge} ${s[tones[a.status]] ?? ""}`}>
                {words(a.status)}
              </span>
            </div>
            <p className={s.muted}>
              {day(a.starts_at)} at {hour(a.starts_at)}, {a.facility_name}
              {a.reason && (
                <>
                  <br />
                  Reason: {a.reason}
                </>
              )}
            </p>
            {a.status === "booked" && (
              <div>
                {sure === a.id ? (
                  <button className={s.ghost} onClick={() => cancel(a.id)}>
                    Yes, cancel this visit
                  </button>
                ) : (
                  <button className={s.ghost} onClick={() => setSure(a.id)}>
                    Cancel
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}