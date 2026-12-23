"use client";

import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, words } from "@/lib/format";
import { tones, type Referral } from "@/lib/types";

const canWithdraw = ["awaiting_sender", "sent", "accepted"];

export default function Referrals() {
  const [list, setList] = useState<Referral[] | null>(null);
  const [share, setShare] = useState<{ [id: string]: boolean }>({});
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ referrals: Referral[] }>("/me/referrals")
      .then((d) => setList(d.referrals ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function post(path: string, body: object) {
    setError("");
    try {
      await api(path, { method: "POST", body: JSON.stringify(body) });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function answer(r: Referral, decision: string) {
    post(`/me/referrals/${r.id}/consent`, {
      decision,
      share_records: share[r.id] ?? true,
    });
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Referrals</h1>
          <p className={s.sub}>
            When a doctor refers you to another hospital, you decide.
          </p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading referrals...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No referrals yet.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((r) => (
          <div key={r.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>
                {r.specialty} at {r.to_hospital}
              </p>
              <span className={`${s.badge} ${s[tones[r.status]] ?? ""}`}>
                {words(r.status)}
              </span>
            </div>
            <p className={s.muted}>
              {r.doctor_name}, {r.from_hospital}, {day(r.created_at)}
              {r.urgency === "urgent" && ", urgent"}
              <br />
              Reason: {r.reason}
              {r.decline_reason && (
                <>
                  <br />
                  Declined: {r.decline_reason}
                </>
              )}
            </p>

            {r.status === "awaiting_consent" && (
              <>
                <label className={s.muted}>
                  <input
                    type="checkbox"
                    checked={share[r.id] ?? true}
                    onChange={(e) =>
                      setShare({ ...share, [r.id]: e.target.checked })
                    }
                  />{" "}
                  Share my records with {r.to_hospital}
                </label>
                <div className={s.btns}>
                  <button
                    className={s.btn}
                    onClick={() => answer(r, "granted")}
                  >
                    Agree
                  </button>
                  <button
                    className={s.ghost}
                    onClick={() => answer(r, "refused")}
                  >
                    Refuse
                  </button>
                </div>
              </>
            )}

            {canWithdraw.includes(r.status) && (
              <div>
                <button
                  className={s.ghost}
                  onClick={() => post(`/me/referrals/${r.id}/withdraw`, {})}
                >
                  Withdraw consent
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}