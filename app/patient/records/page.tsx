"use client";

import { useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, words } from "@/lib/format";
import type { HealthRecord } from "@/lib/types";

export default function Records() {
  const [list, setList] = useState<HealthRecord[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ records: HealthRecord[] }>("/me/records")
      .then((d) => setList(d.records ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  const sorted = [...(list ?? [])].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  );

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Health records</h1>
          <p className={s.sub}>
            Notes from your visits at every hospital, newest first.
          </p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading records...</p>}
      {list && sorted.length === 0 && (
        <div className={s.empty}>No records yet.</div>
      )}

      <div className={s.list}>
        {sorted.map((r) => (
          <div key={r.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{words(r.kind)}</p>
              {r.version > 1 && (
                <span className={`${s.badge} ${s.amber}`}>Corrected</span>
              )}
            </div>
            <p className={s.muted}>
              {day(r.created_at)}, {r.facility_name}, by {r.author_name}
            </p>
            <dl className={s.kv}>
              {Object.entries(r.data ?? {}).map(([k, v]) => (
                <div key={k}>
                  <dt>{words(k)}</dt>
                  <dd>{String(v)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}