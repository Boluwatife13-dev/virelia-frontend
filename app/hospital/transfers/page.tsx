"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { post } from "@/lib/admin";
import { day } from "@/lib/format";
import type { Hospital } from "@/lib/types";
import type { HTransfer } from "@/lib/hospital";

function Ask({ done }: { done: (m: string) => void }) {
  const [places, setPlaces] = useState<Hospital[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ hospitals: Hospital[] }>("/facilities")
      .then((d) => setPlaces(d.hospitals ?? []))
      .catch(() => null);
  }, []);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    setError("");
    try {
      await post("/transfers", {
        patient_network_id: String(f.get("nid")).trim(),
        holding_facility_id: f.get("hospital"),
        reason: String(f.get("reason")).trim(),
      });
      form.reset();
      done("Request created. The patient must agree before the other hospital sees it.");
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className={`${s.card} ${s.form}`} onSubmit={send}>
      <div className={s.cardHead}>
        <h2>Ask another hospital for records</h2>
      </div>
      <div className={s.grid2}>
        <label className={s.field}>
          Patient network ID
          <input className={s.input} name="nid" required />
        </label>
        <label className={s.field}>
          Hospital that holds the records
          <select className={s.input} name="hospital" required>
            {places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={s.field}>
        Why you need them
        <textarea
          className={s.input}
          rows={2}
          name="reason"
          maxLength={300}
          placeholder="Patient is now treated here for diabetes"
          required
        />
      </label>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={s.btn} disabled={busy}>
          {busy ? "Sending..." : "Ask for records"}
        </button>
      </div>
    </form>
  );
}

export default function Transfers() {
  const [list, setList] = useState<HTransfer[] | null>(null);
  const [asking, setAsking] = useState(false);
  const [open, setOpen] = useState("");
  const [why, setWhy] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ transfers: HTransfer[] }>("/transfers")
      .then((d) => setList(d.transfers ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function act(t: HTransfer, what: string) {
    setError("");
    setOk("");
    try {
      await post(
        `/transfers/${t.id}/${what}`,
        what === "decline" ? { reason: why.trim() } : {},
      );
      setOpen("");
      setWhy("");
      setOk(
        what === "send"
          ? `${t.patient_name}'s records were sent to ${t.to_hospital}.`
          : "Request declined.",
      );
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Record transfers</h1>
          <p className={s.sub}>
            Other hospitals asking for records you hold. The patient has already
            agreed to each one.
          </p>
        </div>
        <button className={s.btn} onClick={() => setAsking(!asking)}>
          {asking ? "Close form" : "Ask for records"}
        </button>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      {asking && (
        <>
          <Ask
            done={(m) => {
              setAsking(false);
              setOk(m);
            }}
          />
          <p />
        </>
      )}

      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No hospital is waiting for records from you.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((t) => (
          <div key={t.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{t.patient_name}</p>
              <span className={`${s.badge} ${s.amber}`}>Waiting for you</span>
            </div>
            <p className={s.muted}>
              {t.network_id}. {t.to_hospital} asked on {day(t.created_at)}
              {t.respond_by ? `. Answer by ${day(t.respond_by)}` : ""}
            </p>
            <div className={s.btns}>
              <button className={s.btnSm} onClick={() => act(t, "send")}>
                Send records
              </button>
              <button
                className={s.ghost}
                onClick={() => setOpen(open === t.id ? "" : t.id)}
              >
                Decline
              </button>
            </div>
            {open === t.id && (
              <form
                className={`${s.form} ${s.drugBox}`}
                onSubmit={(e) => {
                  e.preventDefault();
                  act(t, "decline");
                }}
              >
                <label className={s.field}>
                  Reason
                  <textarea
                    className={s.input}
                    rows={2}
                    maxLength={300}
                    value={why}
                    onChange={(e) => setWhy(e.target.value)}
                    required
                  />
                </label>
                <div>
                  <button className={`${s.btn} ${s.redBtn}`}>Decline request</button>
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}