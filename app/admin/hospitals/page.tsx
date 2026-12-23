"use client";

import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { post, shades, type HospitalStat } from "@/lib/admin";
import { words } from "@/lib/format";

function Suspend({ h, done }: { h: HospitalStat; done: () => void }) {
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function go() {
    setBusy(true);
    setError("");
    try {
      await post(`/platform/facilities/${h.id}/suspend`, { reason: why.trim() });
      done();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form
      className={`${s.form} ${s.drugBox}`}
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <label className={s.field}>
        Why is this hospital being suspended?
        <textarea
          className={s.input}
          rows={2}
          maxLength={500}
          value={why}
          onChange={(e) => setWhy(e.target.value)}
          required
        />
      </label>
      <p className={s.muted}>
        All {h.staff} staff will be logged out straight away and can&apos;t
        log in until you reinstate the hospital.
      </p>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={`${s.btn} ${s.redBtn}`} disabled={busy}>
          {busy ? "Suspending..." : "Suspend hospital"}
        </button>
      </div>
    </form>
  );
}

export default function Hospitals() {
  const [list, setList] = useState<HospitalStat[] | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ hospitals: HospitalStat[] }>("/platform/stats/hospitals")
      .then((d) => setList(d.hospitals ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function act(h: HospitalStat, what: string) {
    setError("");
    setOk("");
    try {
      await post(`/platform/facilities/${h.id}/${what}`);
      setOk(
        what === "reinstate"
          ? `${h.name} is back on the network.`
          : `Invite sent again to the admin of ${h.name}.`,
      );
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const t = q.trim().toLowerCase();
  const shown = (list ?? []).filter(
    (h) =>
      !t || h.name.toLowerCase().includes(t) || h.state.toLowerCase().includes(t),
  );

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Hospitals</h1>
          <p className={s.sub}>Every hospital on the network.</p>
        </div>
      </div>

      <div className={`${s.card} ${s.searchBar}`}>
        <input
          className={s.input}
          placeholder="Search by name or state"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <p />

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && shown.length === 0 && (
        <div className={s.empty}>No hospitals found.</div>
      )}

      <div className={s.list}>
        {shown.map((h) => (
          <div key={h.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{h.name}</p>
              <span className={`${s.badge} ${s[shades[h.status]] ?? ""}`}>
                {words(h.status)}
              </span>
            </div>
            <p className={s.muted}>
              {h.state}. {h.doctors} doctors, {h.staff} staff, {h.patients}{" "}
              patients, {h.appointments_30d} visits in the last 30 days
            </p>
            <div className={s.btns}>
              {h.status === "approved" ? (
                <>
                  <button
                    className={s.ghost}
                    onClick={() => act(h, "resend-invite")}
                  >
                    Resend admin invite
                  </button>
                  <button
                    className={s.ghost}
                    onClick={() => setOpen(open === h.id ? "" : h.id)}
                  >
                    {open === h.id ? "Keep it live" : "Suspend"}
                  </button>
                </>
              ) : (
                <button
                  className={s.btnSm}
                  onClick={() => act(h, "reinstate")}
                >
                  Reinstate
                </button>
              )}
            </div>
            {open === h.id && (
              <Suspend
                h={h}
                done={() => {
                  setOpen("");
                  setOk(`${h.name} is suspended and its staff are logged out.`);
                  load();
                }}
              />
            )}
          </div>
        ))}
      </div>
    </>
  );
}