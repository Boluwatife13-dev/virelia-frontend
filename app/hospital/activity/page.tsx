"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import type { AuditRow } from "@/lib/admin";
import { day, hour, words } from "@/lib/format";
import { roles, type Member } from "@/lib/hospital";

export default function Activity() {
  const [staff, setStaff] = useState<Member[]>([]);
  const [who, setWho] = useState("");
  const [list, setList] = useState<AuditRow[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback((actor: string) => {
    setList(null);
    setError("");
    api<{ entries: AuditRow[] }>(`/audit${actor ? `?actor_id=${actor}` : ""}`)
      .then((d) => setList(d.entries ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    load("");
    api<{ staff: Member[] }>("/staff")
      .then((d) => setStaff(d.staff ?? []))
      .catch(() => null);
  }, [load]);

  function go(e: FormEvent) {
    e.preventDefault();
    load(who);
  }

  const name = (id: string | null) => {
    const m = staff.find((x) => x.user_id === id);
    return m ? `${m.first_name} ${m.last_name}` : id ? "Patient or other" : "System";
  };

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Activity log</h1>
          <p className={s.sub}>
            Who signed in, opened a record or changed something at your
            hospital. Showing the latest 200 entries.
          </p>
        </div>
      </div>

      <form className={`${s.card} ${s.searchBar}`} onSubmit={go}>
        <select
          className={s.input}
          value={who}
          onChange={(e) => setWho(e.target.value)}
        >
          <option value="">Everyone</option>
          {staff.map((m) => (
            <option key={m.user_id} value={m.user_id}>
              {m.first_name} {m.last_name}, {roles[m.role] ?? m.role}
            </option>
          ))}
        </select>
        <button className={s.btn}>Show</button>
      </form>
      <p />

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No activity yet.</div>
      )}

      {list && list.length > 0 && (
        <div className={`${s.card} ${s.tableWrap}`}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>When</th>
                <th>What happened</th>
                <th>Who</th>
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
                    <b>{name(r.actor_id)}</b>
                    <small>{r.actor_role ? words(r.actor_role) : ""}</small>
                  </td>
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