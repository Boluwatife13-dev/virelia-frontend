"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day } from "@/lib/format";
import type { Consent } from "@/lib/types";

type Kind = "referrals" | "transfers";

function AnswerForm({
  kind,
  item,
  done,
}: {
  kind: Kind;
  item: Consent;
  done: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e: FormEvent<HTMLFormElement>, decision: string) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await api(`/desk/${kind}/${item.id}/consent`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          share_records: f.get("share") === "on",
          witness_name: String(f.get("witness_name")).trim(),
          form_reference: String(f.get("form_reference")).trim(),
        }),
      });
      done(decision === "granted" ? "Consent recorded." : "Refusal recorded.");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  let choice = "granted";

  return (
    <form
      className={`${s.form} ${s.drugBox}`}
      onSubmit={(e) => send(e, choice)}
    >
      <div className={s.grid2}>
        <label className={s.field}>
          Witness name
          <input className={s.input} name="witness_name" required />
        </label>
        <label className={s.field}>
          Signed form number
          <input
            className={s.input}
            name="form_reference"
            placeholder="CF-0012"
            required
          />
        </label>
      </div>
      {kind === "referrals" && (
        <label className={s.switchLabel}>
          <input type="checkbox" name="share" defaultChecked />
          Patient agrees to share their records
        </label>
      )}
      {error && <p className={s.error}>{error}</p>}
      <div className={s.btns}>
        <button
          className={s.btnSm}
          disabled={busy}
          onClick={() => (choice = "granted")}
        >
          Patient agrees
        </button>
        <button
          className={s.ghost}
          disabled={busy}
          onClick={() => (choice = "refused")}
        >
          Patient refuses
        </button>
      </div>
    </form>
  );
}

export default function Consents() {
  const [kind, setKind] = useState<Kind>("referrals");
  const [list, setList] = useState<Consent[] | null>(null);
  const [open, setOpen] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setList(null);
    setError("");
    api<Record<Kind, Consent[]>>(`/desk/${kind}`)
      .then((d) => setList(d[kind] ?? []))
      .catch((e: Error) => setError(e.message));
  }, [kind]);

  useEffect(load, [load]);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Consents</h1>
          <p className={s.sub}>
            For patients who give consent on paper at the desk instead of in the
            app.
          </p>
        </div>
      </div>

      <div className={s.tabs}>
        {(["referrals", "transfers"] as const).map((k) => (
          <button
            key={k}
            className={`${s.tab} ${kind === k ? s.tabOn : ""}`}
            onClick={() => {
              setKind(k);
              setOpen("");
              setOk("");
            }}
          >
            {k === "referrals" ? "Referrals" : "Record transfers"}
          </button>
        ))}
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>Nothing is waiting for consent.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((c) => (
          <div key={c.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{c.patient_name}</p>
              <span className={`${s.badge} ${s.amber}`}>
                Waiting for consent
              </span>
            </div>
            <p className={s.muted}>
              {c.network_id}.{" "}
              {kind === "referrals"
                ? `Referred to ${c.to_hospital}${c.specialty ? ` for ${c.specialty}` : ""}`
                : `Records from ${c.from_hospital} to ${c.to_hospital}`}
              , {day(c.created_at)}
              {c.reason ? `. Reason: ${c.reason}` : ""}
            </p>
            {open === c.id ? (
              <AnswerForm
                kind={kind}
                item={c}
                done={(msg) => {
                  setOpen("");
                  setOk(msg);
                  load();
                }}
              />
            ) : (
              <div>
                <button className={s.btnSm} onClick={() => setOpen(c.id)}>
                  Record the patient&apos;s answer
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}