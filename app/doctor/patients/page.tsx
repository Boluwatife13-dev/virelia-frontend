"use client";

import Link from "next/link";
import { useState } from "react";
import s from "@/components/dash/dash.module.css";
import { chart, useVisits } from "@/lib/doctor";
import { day } from "@/lib/format";
import type { Appointment } from "@/lib/types";

export default function Patients() {
  const { list, error } = useVisits(-14, 3);
  const [q, setQ] = useState("");

  const seen = new Map<string, { a: Appointment; visits: number }>();
  for (const a of list ?? []) {
    if (!a.network_id) continue;
    const p = seen.get(a.network_id);
    if (p) p.visits++;
    else seen.set(a.network_id, { a, visits: 1 });
  }

  const term = q.trim().toLowerCase();
  const people = [...seen.values()].filter(
    ({ a }) =>
      !term ||
      a.patient_name?.toLowerCase().includes(term) ||
      a.network_id?.toLowerCase().includes(term),
  );

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Patients</h1>
          <p className={s.sub}>
            People you saw in the last two weeks or will see in the next few
            days.
          </p>
        </div>
        <input
          className={`${s.input} ${s.search}`}
          placeholder="Search by name or network ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading patients...</p>}
      {list && people.length === 0 && (
        <div className={s.empty}>
          {term ? "No patient matches your search." : "No patients yet."}
        </div>
      )}

      <div className={s.people}>
        {people.map(({ a, visits }) => (
          <Link key={a.network_id} href={chart(a)} className={s.person}>
            <span className={s.avatar}>
              {(a.patient_name ?? "?")
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")}
            </span>
            <div>
              <b>{a.patient_name}</b>
              <small>{a.network_id}</small>
              <small>
                {visits} visit{visits > 1 ? "s" : ""}, latest {day(a.starts_at)}
              </small>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}