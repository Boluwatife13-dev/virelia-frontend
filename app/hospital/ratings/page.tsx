"use client";

import { useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { initials } from "@/lib/desk";
import { stars, type Rating } from "@/lib/hospital";

export default function Ratings() {
  const [list, setList] = useState<Rating[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ ratings: Rating[] }>("/hospital/ratings")
      .then((d) => setList(d.ratings ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  const all = list ?? [];
  const total = all.reduce((n, r) => n + r.count, 0);
  const avg = total
    ? all.reduce((n, r) => n + r.average * r.count, 0) / total
    : 0;

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Ratings</h1>
          <p className={s.sub}>
            Stars patients gave after their visits, by doctor.
          </p>
        </div>
        {total > 0 && (
          <span className={s.chip}>
            Hospital average <b>{avg.toFixed(1)} from {total} visits</b>
          </span>
        )}
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No patient has rated a visit yet.</div>
      )}

      <div className={s.list}>
        {all.map((r) => (
          <div key={r.doctor_id} className={s.item}>
            <div className={s.visit}>
              <span className={`${s.avatar} ${s.midAvatar}`}>
                {initials(r.name)}
              </span>
              <div className={s.grow}>
                <div className={s.row}>
                  <p className={s.title}>Dr. {r.name}</p>
                  <span className={`${s.badge} ${r.average >= 4 ? s.green : r.average >= 3 ? s.amber : s.red}`}>
                    {r.average.toFixed(1)}
                  </span>
                </div>
                <p className={s.muted}>
                  <span className={s.starRow}>{stars(r.average)}</span> from{" "}
                  {r.count} {r.count === 1 ? "visit" : "visits"}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}