"use client";

import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { post } from "@/lib/admin";
import { query } from "@/lib/desk";
import { day, hour, iso, words } from "@/lib/format";
import type { Slot } from "@/lib/types";
import type { HReferral, Member } from "@/lib/hospital";

function Accept({ r, done }: { r: HReferral; done: (m: string) => void }) {
  const [docs, setDocs] = useState<Member[]>([]);
  const [doc, setDoc] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDate(iso(new Date()));
    api<{ staff: Member[] }>("/staff")
      .then((d) => {
        const list = (d.staff ?? []).filter(
          (m) => m.role === "doctor" && m.status === "active",
        );
        setDocs(list);
        if (list[0]) setDoc(list[0].user_id);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!doc || !date) return;
    setSlots(null);
    setPick("");
    api<{ slots: Slot[] }>(`/doctors/${doc}/slots?date=${date}`)
      .then((d) => setSlots(d.slots ?? []))
      .catch(() => setSlots([]));
  }, [doc, date]);

  async function go() {
    setBusy(true);
    setError("");
    try {
      await post(`/referrals/${r.id}/accept`, { doctor_id: doc, starts_at: pick });
      done(`Referral accepted. ${r.patient_name} is booked for ${day(pick)} at ${hour(pick)}.`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className={`${s.form} ${s.drugBox}`}>
      <div className={s.grid2}>
        <label className={s.field}>
          Doctor
          <select
            className={s.input}
            value={doc}
            onChange={(e) => setDoc(e.target.value)}
          >
            {docs.map((d) => (
              <option key={d.user_id} value={d.user_id}>
                Dr. {d.first_name} {d.last_name}
                {d.specialty ? `, ${d.specialty}` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Day
          <input
            className={s.input}
            type="date"
            value={date}
            min={iso(new Date())}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </div>
      {docs.length === 0 && (
        <p className={s.muted}>Invite a doctor first to accept referrals.</p>
      )}
      {doc && !slots && <p className={s.muted}>Loading times...</p>}
      {slots?.length === 0 && (
        <p className={s.muted}>No free times on this day. Try another day.</p>
      )}
      <div className={s.slots}>
        {(slots ?? []).map((t) => (
          <button
            type="button"
            key={t.starts_at}
            className={`${s.slot} ${pick === t.starts_at ? s.slotOn : ""}`}
            onClick={() => setPick(t.starts_at)}
          >
            {hour(t.starts_at)}
          </button>
        ))}
      </div>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={s.btnSm} disabled={!pick || busy} onClick={go}>
          {busy ? "Booking..." : "Accept and book"}
        </button>
      </div>
    </div>
  );
}

function Decline({ r, done }: { r: HReferral; done: (m: string) => void }) {
  const [why, setWhy] = useState("");
  const [error, setError] = useState("");

  async function go() {
    setError("");
    try {
      await post(`/referrals/${r.id}/decline`, { reason: why.trim() });
      done("Referral declined. The sending hospital has been told why.");
    } catch (e) {
      setError((e as Error).message);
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
        Reason, sent to the other hospital
        <textarea
          className={s.input}
          rows={2}
          maxLength={300}
          value={why}
          onChange={(e) => setWhy(e.target.value)}
          placeholder="We have no cardiologist available this month"
          required
        />
      </label>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={`${s.btn} ${s.redBtn}`}>Decline referral</button>
      </div>
    </form>
  );
}

export default function Referrals() {
  const [tab, setTab] = useState("out");
  const [list, setList] = useState<HReferral[] | null>(null);
  const [open, setOpen] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (query().get("tab") === "in") setTab("in");
  }, []);

  const load = useCallback(() => {
    setList(null);
    setError("");
    const path = tab === "out" ? "/referrals/outgoing" : "/referrals/incoming";
    api<{ referrals: HReferral[] }>(path)
      .then((d) => setList(d.referrals ?? []))
      .catch((e: Error) => setError(e.message));
  }, [tab]);

  useEffect(load, [load]);

  function done(m: string) {
    setOpen("");
    setOk(m);
    load();
  }

  async function send(r: HReferral) {
    setError("");
    setOk("");
    try {
      await post(`/referrals/${r.id}/send`, { patient_network_id: r.network_id });
      done(`Referral sent to ${r.to_hospital}.`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Referrals</h1>
          <p className={s.sub}>
            Send your doctors&apos; referrals once the patient agrees, and answer
            referrals other hospitals send you.
          </p>
        </div>
      </div>

      <div className={s.tabs}>
        {[
          ["out", "Ready to send"],
          ["in", "Sent to us"],
        ].map(([k, l]) => (
          <button
            key={k}
            className={`${s.tab} ${tab === k ? s.tabOn : ""}`}
            onClick={() => {
              setTab(k);
              setOpen("");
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
        <div className={s.empty}>Nothing is waiting here.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((r) => (
          <div key={r.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{r.patient_name}</p>
              <div className={s.btns}>
                {r.urgency === "urgent" && (
                  <span className={`${s.badge} ${s.red}`}>Urgent</span>
                )}
                <span className={s.badge}>{words(r.specialty)}</span>
              </div>
            </div>
            <p className={s.muted}>
              {r.network_id}.{" "}
              {tab === "out"
                ? `${r.doctor_name} is referring them to ${r.to_hospital}`
                : `From ${r.doctor_name} at ${r.from_hospital}`}
              , {day(r.created_at)}
              {r.respond_by ? `. Answer by ${day(r.respond_by)}` : ""}
            </p>
            <div className={s.noteBox}>
              <p>{r.reason}</p>
              {r.question && <p>Question: {r.question}</p>}
              <p>
                {r.share_records
                  ? "The patient agreed to share their records."
                  : "The patient's records are not shared."}
              </p>
            </div>
            {tab === "out" ? (
              <div>
                <button className={s.btnSm} onClick={() => send(r)}>
                  Send to {r.to_hospital}
                </button>
              </div>
            ) : (
              <>
                <div className={s.btns}>
                  <button
                    className={s.btnSm}
                    onClick={() => setOpen(open === `a${r.id}` ? "" : `a${r.id}`)}
                  >
                    Accept
                  </button>
                  <button
                    className={s.ghost}
                    onClick={() => setOpen(open === `d${r.id}` ? "" : `d${r.id}`)}
                  >
                    Decline
                  </button>
                </div>
                {open === `a${r.id}` && <Accept r={r} done={done} />}
                {open === `d${r.id}` && <Decline r={r} done={done} />}
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}