"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day } from "@/lib/format";
import type { Hours, TimeOff } from "@/lib/types";

const names = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

type Row = { on: boolean; starts: string; ends: string };

export default function Schedule() {
  const me = useMe();
  const [rows, setRows] = useState<Row[]>(
    names.map((_, i) => ({
      on: i > 0 && i < 6,
      starts: "09:00",
      ends: "17:00",
    })),
  );
  const [off, setOff] = useState<TimeOff[] | null>(null);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ hours: Hours[] }>(`/doctors/${me.user.id}/hours`)
      .then((d) => {
        const h = d.hours ?? [];
        if (!h.length) return;
        setRows(
          names.map((_, i) => {
            const m = h.find((x) => x.weekday === i);
            return m
              ? {
                  on: true,
                  starts: m.starts.slice(0, 5),
                  ends: m.ends.slice(0, 5),
                }
              : { on: false, starts: "09:00", ends: "17:00" };
          }),
        );
      })
      .catch(() => null);
  }, [me.user.id]);

  const loadOff = useCallback(() => {
    api<{ time_off: TimeOff[] }>("/doctor/time-off")
      .then((d) => setOff(d.time_off ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(loadOff, [loadOff]);

  function edit(i: number, patch: Partial<Row>) {
    setRows(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  }

  async function saveHours() {
    setOk("");
    setError("");
    try {
      await api("/doctor/hours", {
        method: "POST",
        body: JSON.stringify({
          hours: rows
            .map((r, weekday) => ({
              weekday,
              starts: r.starts,
              ends: r.ends,
              on: r.on,
            }))
            .filter((r) => r.on)
            .map(({ weekday, starts, ends }) => ({ weekday, starts, ends })),
        }),
      });
      setOk("Working hours saved.");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function addOff(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      if (String(v).trim()) body[k] = String(v).trim();
    });
    setOk("");
    setError("");
    try {
      const d = await api<{ appointments_to_review?: unknown[] }>(
        "/doctor/time-off",
        { method: "POST", body: JSON.stringify(body) },
      );
      const n = d.appointments_to_review?.length ?? 0;
      setOk(
        n
          ? `Time off saved. ${n} booked visit${n > 1 ? "s" : ""} fall in this time, so the front desk will need to move them.`
          : "Time off saved.",
      );
      form.reset();
      loadOff();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function removeOff(id: string) {
    setError("");
    try {
      await api(`/doctor/time-off/${id}`, { method: "DELETE" });
      loadOff();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Schedule</h1>
          <p className={s.sub}>
            Patients can only book you during your working hours.
          </p>
        </div>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Working hours</h2>
          </div>
          <div className={s.week}>
            {rows.map((r, i) => (
              <div key={i} className={`${s.dayRow} ${r.on ? "" : s.dayOff}`}>
                <label className={s.switchLabel}>
                  <input
                    type="checkbox"
                    checked={r.on}
                    onChange={(e) => edit(i, { on: e.target.checked })}
                  />
                  {names[i]}
                </label>
                {r.on ? (
                  <div className={s.btns}>
                    <input
                      className={`${s.input} ${s.timeInput}`}
                      type="time"
                      value={r.starts}
                      onChange={(e) => edit(i, { starts: e.target.value })}
                    />
                    <span className={s.muted}>to</span>
                    <input
                      className={`${s.input} ${s.timeInput}`}
                      type="time"
                      value={r.ends}
                      onChange={(e) => edit(i, { ends: e.target.value })}
                    />
                  </div>
                ) : (
                  <span className={s.muted}>Not working</span>
                )}
              </div>
            ))}
          </div>
          <p />
          <button className={s.btn} onClick={saveHours}>
            Save working hours
          </button>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Time off</h2>
          </div>
          <form className={s.form} onSubmit={addOff}>
            <div className={s.grid2}>
              <label className={s.field}>
                From
                <input
                  className={s.input}
                  type="date"
                  name="starts_on"
                  required
                />
              </label>
              <label className={s.field}>
                To
                <input
                  className={s.input}
                  type="date"
                  name="ends_on"
                  required
                />
              </label>
            </div>
            <label className={s.field}>
              Reason (optional)
              <input className={s.input} name="reason" placeholder="Leave" />
            </label>
            <div>
              <button className={s.btn}>Add time off</button>
            </div>
          </form>
          <p />
          {off && off.length === 0 && (
            <p className={s.muted}>No time off booked.</p>
          )}
          <ul className={s.drugs}>
            {(off ?? []).map((t) => (
              <li key={t.id}>
                <b>
                  {day(t.starts_on)} to {day(t.ends_on)}
                </b>
                <small>
                  {t.reason ?? ""}{" "}
                  <button className={s.linkBtn} onClick={() => removeOff(t.id)}>
                    Remove
                  </button>
                </small>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}