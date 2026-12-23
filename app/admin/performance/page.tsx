"use client";

import { useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { hours, shades, type HospitalStat } from "@/lib/admin";
import { words } from "@/lib/format";

type Key = keyof HospitalStat;

const cols: [Key, string][] = [
  ["doctors", "Doctors"],
  ["patients", "Patients"],
  ["appointments_30d", "Visits, 30 days"],
  ["referrals_sent", "Referrals sent"],
  ["referrals_received", "Referrals received"],
  ["transfers_requested", "Records requested"],
  ["transfers_received", "Records held"],
  ["avg_referral_reply_hours", "Referral reply"],
  ["avg_transfer_reply_hours", "Transfer reply"],
];

export default function Performance() {
  const [list, setList] = useState<HospitalStat[] | null>(null);
  const [by, setBy] = useState<Key>("appointments_30d");
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ hospitals: HospitalStat[] }>("/platform/stats/hospitals")
      .then((d) => setList(d.hospitals ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  const rows = [...(list ?? [])].sort((a, b) => {
    const x = Number(a[by] ?? -1);
    const y = Number(b[by] ?? -1);
    return by.startsWith("avg") ? x - y : y - x;
  });

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Performance</h1>
          <p className={s.sub}>
            How each hospital uses the network. Reply times are the average
            hours a hospital takes to answer referrals and record requests.
            Click a column to sort.
          </p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No hospitals on the network yet.</div>
      )}

      {list && list.length > 0 && (
        <div className={`${s.card} ${s.tableWrap}`}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Hospital</th>
                {cols.map(([k, l]) => (
                  <th key={k}>
                    <button
                      className={`${s.sortBtn} ${by === k ? s.sortOn : ""}`}
                      onClick={() => setBy(k)}
                    >
                      {l}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => (
                <tr key={h.id}>
                  <td>
                    <b>{h.name}</b>
                    <small>
                      {h.state}
                      {h.status !== "approved" && (
                        <span
                          className={`${s.badge} ${s[shades[h.status]] ?? ""}`}
                        >
                          {words(h.status)}
                        </span>
                      )}
                    </small>
                  </td>
                  {cols.map(([k]) => (
                    <td key={k}>
                      {k.startsWith("avg")
                        ? hours(h[k] as number | null)
                        : Number(h[k]).toLocaleString()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}