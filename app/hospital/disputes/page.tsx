"use client";

import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { post } from "@/lib/admin";
import { day, words } from "@/lib/format";
import type { Dispute } from "@/lib/hospital";

const tabs = [
  ["open", "Open"],
  ["resolved", "Resolved"],
  ["rejected", "Rejected"],
];

export default function Disputes() {
  const [view, setView] = useState("open");
  const [list, setList] = useState<Dispute[] | null>(null);
  const [open, setOpen] = useState("");
  const [text, setText] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setList(null);
    setError("");
    api<{ disputes: Dispute[] }>(`/hospital/disputes?status=${view}`)
      .then((d) => setList(d.disputes ?? []))
      .catch((e: Error) => setError(e.message));
  }, [view]);

  useEffect(load, [load]);

  async function handle(d: Dispute, status: string) {
    setError("");
    try {
      await post(`/hospital/disputes/${d.id}/handle`, {
        status,
        response: text.trim(),
      });
      setOpen("");
      setText("");
      setOk(`Dispute ${status}. ${d.patient_name} can see your answer.`);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Disputes</h1>
          <p className={s.sub}>
            Patients who think a record from your hospital is wrong. Check with
            the doctor, then answer.
          </p>
        </div>
      </div>

      <div className={s.tabs}>
        {tabs.map(([k, l]) => (
          <button
            key={k}
            className={`${s.tab} ${view === k ? s.tabOn : ""}`}
            onClick={() => {
              setView(k);
              setOk("");
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No disputes here.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((d) => (
          <div key={d.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{d.patient_name}</p>
              <span className={s.badge}>{words(d.entry_kind)} record</span>
            </div>
            <p className={s.muted}>
              {d.network_id}. Raised {day(d.created_at)}
              {d.handled_at ? `, answered ${day(d.handled_at)}` : ""}
            </p>
            <div className={s.noteBox}>
              <p>{d.reason}</p>
              {d.response && <span>Your answer: {d.response}</span>}
            </div>
            {d.status === "open" &&
              (open === d.id ? (
                <div className={`${s.form} ${s.drugBox}`}>
                  <label className={s.field}>
                    Your answer to the patient
                    <textarea
                      className={s.input}
                      rows={3}
                      maxLength={1000}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Dr. Balogun checked the record and corrected the blood pressure reading."
                    />
                  </label>
                  <div className={s.btns}>
                    <button
                      className={s.btnSm}
                      disabled={!text.trim()}
                      onClick={() => handle(d, "resolved")}
                    >
                      Fixed, mark resolved
                    </button>
                    <button
                      className={s.ghost}
                      disabled={!text.trim()}
                      onClick={() => handle(d, "rejected")}
                    >
                      Record is correct, reject
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <button className={s.btnSm} onClick={() => setOpen(d.id)}>
                    Answer
                  </button>
                </div>
              ))}
          </div>
        ))}
      </div>
    </>
  );
}