"use client";

import { useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day } from "@/lib/format";
import type { Prescription } from "@/lib/types";

export default function Pharmacy() {
  const [nid, setNid] = useState("");
  const [list, setList] = useState<Prescription[] | null>(null);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function find(e?: FormEvent) {
    e?.preventDefault();
    if (!nid.trim()) return;
    setError("");
    try {
      const d = await api<{ prescriptions: Prescription[] }>(
        `/prescriptions?network_id=${encodeURIComponent(nid.trim())}`,
      );
      setList(d.prescriptions ?? []);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function dispense(id: string) {
    setError("");
    setOk("");
    try {
      await api(`/prescriptions/${id}/dispense`, {
        method: "POST",
        body: "{}",
      });
      setOk("Marked as dispensed.");
      find();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Pharmacy</h1>
          <p className={s.sub}>
            Find a patient&apos;s active prescriptions from this hospital and
            hand them out.
          </p>
        </div>
      </div>

      <form className={`${s.card} ${s.searchBar}`} onSubmit={find}>
        <input
          className={s.input}
          placeholder="Patient network ID"
          value={nid}
          onChange={(e) => setNid(e.target.value)}
        />
        <button className={s.btn}>Find prescriptions</button>
      </form>
      <p />

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>
          No active prescriptions from this hospital for this patient.
        </div>
      )}

      <div className={s.list}>
        {(list ?? []).map((p) => (
          <div key={p.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>From {p.doctor_name}</p>
              <span className={`${s.badge} ${s.green}`}>Active</span>
            </div>
            <p className={s.muted}>
              Written {day(p.created_at)}, ends {day(p.ends_on)}
            </p>
            <ul className={s.drugs}>
              {p.items.map((d) => (
                <li key={d.drug_name}>
                  <b>
                    {d.drug_name} {d.dose}
                  </b>
                  <small>
                    {d.frequency} for {d.duration_days} days
                    {d.instructions ? `, ${d.instructions}` : ""}
                  </small>
                </li>
              ))}
            </ul>
            {p.notes && <p className={s.muted}>Note: {p.notes}</p>}
            <div>
              <button className={s.btnSm} onClick={() => dispense(p.id)}>
                Mark as dispensed
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}