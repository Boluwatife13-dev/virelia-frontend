"use client";

import { useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, words } from "@/lib/format";
import { tones, type Prescription } from "@/lib/types";

export default function Prescriptions() {
  const [list, setList] = useState<Prescription[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ prescriptions: Prescription[] }>("/me/prescriptions")
      .then((d) => setList(d.prescriptions ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Prescriptions</h1>
          <p className={s.sub}>Medicines your doctors have prescribed.</p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading prescriptions...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No prescriptions yet.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((p) => (
          <div key={p.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>From {p.doctor_name}</p>
              <span className={`${s.badge} ${s[tones[p.status]] ?? ""}`}>
                {words(p.status)}
              </span>
            </div>
            <p className={s.muted}>
              {p.hospital}, {day(p.created_at)}, ends {day(p.ends_on)}
            </p>
            <ul className={s.drugs}>
              {p.items.map((d) => (
                <li key={d.drug_name}>
                  <b>
                    {d.drug_name} {d.dose}
                  </b>
                  <small>
                    {d.frequency} for {d.duration_days} days
                    {d.instructions && `, ${d.instructions}`}
                  </small>
                </li>
              ))}
            </ul>
            {p.notes && <p className={s.muted}>Note: {p.notes}</p>}
          </div>
        ))}
      </div>
    </>
  );
}