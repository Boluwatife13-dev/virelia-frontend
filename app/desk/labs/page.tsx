"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, hour, words } from "@/lib/format";
import type { LabOrder } from "@/lib/types";

const views = [
  ["ordered", "Take sample"],
  ["collected", "Enter result"],
  ["resulted", "Done"],
];

type Row = { k: string; v: string };

function ResultForm({ lab, done }: { lab: LabOrder; done: () => void }) {
  const [rows, setRows] = useState<Row[]>([{ k: "", v: "" }]);
  const [summary, setSummary] = useState("");
  const [abnormal, setAbnormal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function edit(i: number, p: Partial<Row>) {
    setRows(rows.map((r, n) => (n === i ? { ...r, ...p } : r)));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(
      rows.filter((r) => r.k.trim()).map((r) => [r.k.trim(), r.v.trim()]),
    );
    try {
      await api(`/labs/${lab.id}/result`, {
        method: "POST",
        body: JSON.stringify({ summary, values, abnormal }),
      });
      done();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className={`${s.form} ${s.drugBox}`} onSubmit={save}>
      <label className={s.field}>
        Result summary
        <textarea
          className={s.input}
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="All values within normal range"
          required
        />
      </label>
      <div className={s.field}>Values (optional)</div>
      {rows.map((r, i) => (
        <div key={i} className={s.grid2}>
          <input
            className={s.input}
            placeholder="Haemoglobin"
            value={r.k}
            onChange={(e) => edit(i, { k: e.target.value })}
          />
          <input
            className={s.input}
            placeholder="13.5 g/dL"
            value={r.v}
            onChange={(e) => edit(i, { v: e.target.value })}
          />
        </div>
      ))}
      <div className={s.btns}>
        <button
          type="button"
          className={s.ghost}
          onClick={() => setRows([...rows, { k: "", v: "" }])}
        >
          + Add a value
        </button>
        <label className={s.switchLabel}>
          <input
            type="checkbox"
            checked={abnormal}
            onChange={(e) => setAbnormal(e.target.checked)}
          />
          Something needs the doctor&apos;s attention
        </label>
      </div>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={s.btn} disabled={busy}>
          {busy ? "Saving..." : "Save result"}
        </button>
      </div>
    </form>
  );
}

export default function Labs() {
  const [view, setView] = useState("ordered");
  const [list, setList] = useState<LabOrder[] | null>(null);
  const [open, setOpen] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setList(null);
    setError("");
    api<{ labs: LabOrder[] }>(`/labs?status=${view}`)
      .then((d) => setList(d.labs ?? []))
      .catch((e: Error) => setError(e.message));
  }, [view]);

  useEffect(load, [load]);

  async function collect(id: string) {
    setError("");
    try {
      await api(`/labs/${id}/collect`, { method: "POST", body: "{}" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Lab</h1>
          <p className={s.sub}>Tests doctors at this hospital have ordered.</p>
        </div>
      </div>

      <div className={s.tabs}>
        {views.map(([k, l]) => (
          <button
            key={k}
            className={`${s.tab} ${view === k ? s.tabOn : ""}`}
            onClick={() => setView(k)}
          >
            {l}
          </button>
        ))}
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>Nothing here right now.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((l) => (
          <div key={l.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{l.test_name}</p>
              <div className={s.btns}>
                {l.urgency === "urgent" && (
                  <span className={`${s.badge} ${s.red}`}>Urgent</span>
                )}
                {l.abnormal && (
                  <span className={`${s.badge} ${s.red}`}>Needs attention</span>
                )}
                <span className={s.badge}>{words(l.status)}</span>
              </div>
            </div>
            <p className={s.muted}>
              {l.patient_name}, {l.network_id}. Ordered by {l.doctor_name} on{" "}
              {day(l.created_at)} at {hour(l.created_at)}
              {l.notes ? `. Note: ${l.notes}` : ""}
            </p>
            {l.summary && <p className={s.big}>{l.summary}</p>}
            {l.status === "ordered" && (
              <div>
                <button className={s.btnSm} onClick={() => collect(l.id)}>
                  Sample taken
                </button>
              </div>
            )}
            {l.status === "collected" &&
              (open === l.id ? (
                <ResultForm
                  lab={l}
                  done={() => {
                    setOpen("");
                    load();
                  }}
                />
              ) : (
                <div>
                  <button className={s.btnSm} onClick={() => setOpen(l.id)}>
                    Enter result
                  </button>
                </div>
              ))}
          </div>
        ))}
      </div>
    </>
  );
}