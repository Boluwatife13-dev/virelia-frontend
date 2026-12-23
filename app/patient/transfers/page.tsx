"use client";

import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, words } from "@/lib/format";
import { tones, type Transfer } from "@/lib/types";

const canWithdraw = ["awaiting_holder", "sent"];

export default function Transfers() {
  const [list, setList] = useState<Transfer[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ transfers: Transfer[] }>("/me/transfers")
      .then((d) => setList(d.transfers ?? []))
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

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Record transfers</h1>
          <p className={s.sub}>
            Hospitals ask before your records move. Nothing is sent without your
            yes.
          </p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading transfers...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No transfer requests.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((t) => (
          <div key={t.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>
                {t.from_hospital} to {t.to_hospital}
              </p>
              <span className={`${s.badge} ${s[tones[t.status]] ?? ""}`}>
                {words(t.status)}
              </span>
            </div>
            <p className={s.muted}>
              Requested {day(t.created_at)}
              {t.respond_by && `, answer by ${day(t.respond_by)}`}
              {t.decline_reason && (
                <>
                  <br />
                  Declined: {t.decline_reason}
                </>
              )}
            </p>

            {t.status === "awaiting_consent" && (
              <div className={s.btns}>
                <button
                  className={s.btn}
                  onClick={() =>
                    post(`/me/transfers/${t.id}/consent`, {
                      decision: "granted",
                    })
                  }
                >
                  Allow transfer
                </button>
                <button
                  className={s.ghost}
                  onClick={() =>
                    post(`/me/transfers/${t.id}/consent`, {
                      decision: "refused",
                    })
                  }
                >
                  Refuse
                </button>
              </div>
            )}

            {canWithdraw.includes(t.status) && (
              <div>
                <button
                  className={s.ghost}
                  onClick={() => post(`/me/transfers/${t.id}/withdraw`, {})}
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