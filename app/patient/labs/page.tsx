"use client";

import { useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, words } from "@/lib/format";
import { tones, type Lab } from "@/lib/types";

export default function Labs() {
  const [list, setList] = useState<Lab[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ labs: Lab[] }>("/me/labs")
      .then((d) => setList(d.labs ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Lab results</h1>
          <p className={s.sub}>Tests your doctors ordered and their results.</p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading lab results...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No lab tests yet.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((l) => (
          <div key={l.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{l.test_name}</p>
              <div className={s.row}>
                {l.abnormal && (
                  <span className={`${s.badge} ${s.red}`}>Needs attention</span>
                )}
                <span className={`${s.badge} ${s[tones[l.status]] ?? ""}`}>
                  {words(l.status)}
                </span>
              </div>
            </div>
            <p className={s.muted}>
              {l.hospital}, ordered by {l.doctor_name} on {day(l.created_at)}
            </p>
            {l.summary && <p className={s.big}>{l.summary}</p>}
            {l.values && (
              <dl className={s.kv}>
                {Object.entries(l.values).map(([k, v]) => (
                  <div key={k}>
                    <dt>{words(k)}</dt>
                    <dd>{String(v)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))}
      </div>
    </>
  );
}