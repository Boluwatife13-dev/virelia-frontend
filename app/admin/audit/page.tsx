"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { isId, type AuditRow, type Facility } from "@/lib/admin";
import { query } from "@/lib/desk";
import { day, hour, words } from "@/lib/format";

function short(v: string | null) {
  return v ? v.slice(0, 8) : "–";
}

export default function Audit() {
  const [places, setPlaces] = useState<Facility[]>([]);
  const [hosp, setHosp] = useState("");
  const [actor, setActor] = useState("");
  const [patient, setPatient] = useState("");
  const [list, setList] = useState<AuditRow[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback((h: string, a: string, p: string) => {
    setError("");
    if ((a && !isId(a)) || (p && !isId(p))) {
      setError("Person and patient IDs must be full IDs, like the ones on the Accounts page.");
      return;
    }
    const f = new URLSearchParams();
    if (h) f.set("facility_id", h);
    if (a) f.set("actor_id", a.trim());
    if (p) f.set("patient_id", p.trim());
    setList(null);
    api<{ entries: AuditRow[] }>(`/platform/audit?${f}`)
      .then((d) => setList(d.entries ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    const a = query().get("actor") ?? "";
    setActor(a);
    load("", a, "");
    api<{ facilities: Facility[] }>("/platform/facilities?status=approved")
      .then((d) => setPlaces(d.facilities ?? []))
      .catch(() => null);
  }, [load]);

  function go(e: FormEvent) {
    e.preventDefault();
    load(hosp, actor, patient);
  }

  const name = (id: string | null) =>
    places.find((p) => p.id === id)?.name ?? (id ? short(id) : "Platform");

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Audit log</h1>
          <p className={s.sub}>
            Every sign-in, record view and change on the network. Showing the
            latest 200 entries.
          </p>
        </div>
      </div>

      <form className={`${s.card} ${s.form}`} onSubmit={go}>
        <div className={s.grid3}>
          <label className={s.field}>
            Hospital
            <select
              className={s.input}
              value={hosp}
              onChange={(e) => setHosp(e.target.value)}
            >
              <option value="">All hospitals</option>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            Done by (account ID)
            <input
              className={s.input}
              value={actor}
              onChange={(e) => setActor(e.target.value)}
            />
          </label>
          <label className={s.field}>
            About patient (patient ID)
            <input
              className={s.input}
              value={patient}
              onChange={(e) => setPatient(e.target.value)}
            />
          </label>
        </div>
        <div className={s.btns}>
          <button className={s.btn}>Show entries</button>
          <button
            type="button"
            className={s.ghost}
            onClick={() => {
              setHosp("");
              setActor("");
              setPatient("");
              load("", "", "");
            }}
          >
            Clear filters
          </button>
        </div>
      </form>
      <p />

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>Nothing matches these filters.</div>
      )}

      {list && list.length > 0 && (
        <div className={`${s.card} ${s.tableWrap}`}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>When</th>
                <th>What happened</th>
                <th>Who</th>
                <th>Hospital</th>
                <th>Patient</th>
                <th>IP address</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{day(r.created_at)}</b>
                    <small>{hour(r.created_at)}</small>
                  </td>
                  <td>{words(r.action.replace(/\./g, " "))}</td>
                  <td>
                    <b>{r.actor_role ? words(r.actor_role) : "System"}</b>
                    <small title={r.actor_id ?? ""}>{short(r.actor_id)}</small>
                  </td>
                  <td>{name(r.facility_id)}</td>
                  <td title={r.patient_id ?? ""}>{short(r.patient_id)}</td>
                  <td>{r.ip ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}