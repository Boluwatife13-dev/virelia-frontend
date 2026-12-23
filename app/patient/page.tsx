"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Svg, useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, hour, words } from "@/lib/format";
import type { Appointment, HealthRecord, Lab, Prescription } from "@/lib/types";

type Data = {
  appts: Appointment[];
  rx: Prescription[];
  labs: Lab[];
  records: HealthRecord[];
};

const i = {
  cal: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  pill: "M9 3h6v4H9zM6 7h12v14H6zM12 11v6M9 14h6",
  lab: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
};

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Overview() {
  const me = useMe();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [hello, setHello] = useState("Welcome");

  useEffect(() => {
    setHello(greet());
    Promise.all([
      api<{ appointments: Appointment[] }>("/me/appointments"),
      api<{ prescriptions: Prescription[] }>("/me/prescriptions"),
      api<{ labs: Lab[] }>("/me/labs"),
      api<{ records: HealthRecord[] }>("/me/records"),
    ])
      .then(([a, p, l, r]) =>
        setData({
          appts: a.appointments ?? [],
          rx: p.prescriptions ?? [],
          labs: l.labs ?? [],
          records: r.records ?? [],
        }),
      )
      .catch((e: Error) => setError(e.message));
  }, []);

  const id = me.patient?.network_id ?? "";

  function copy() {
    navigator.clipboard?.writeText(id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  const now = Date.now();
  const upcoming = (data?.appts ?? [])
    .filter((a) => ["booked", "checked_in"].includes(a.status))
    .filter((a) => new Date(a.starts_at).getTime() > now)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const next = upcoming[0];
  const active = (data?.rx ?? []).filter((p) => p.status === "active");
  const results = (data?.labs ?? []).filter((l) => l.status === "resulted");
  const latest = results[0];
  const recent = [...(data?.records ?? [])]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4);
  const drugs = active.flatMap((p) => p.items).slice(0, 4);

  const stats = [
    [upcoming.length, "Upcoming visits", i.cal, "/patient/appointments"],
    [active.length, "Active prescriptions", i.pill, "/patient/prescriptions"],
    [results.length, "Lab results", i.lab, "/patient/labs"],
    [data?.records.length ?? 0, "Health records", i.doc, "/patient/records"],
  ] as const;

  return (
    <>
      <section className={s.hero}>
        <div>
          <h1>
            {hello}, {me.first_name}
          </h1>
          <p>
            Your records from every Virelia hospital, in one place. Nothing is
            shared without your consent.
          </p>
          <div className={s.btns}>
            <Link href="/patient/book" className={s.heroBtn}>
              Book a visit
            </Link>
            <Link href="/patient/records" className={s.heroGhost}>
              View my records
            </Link>
          </div>
        </div>
        <div className={s.idCard}>
          <small>Your Virelia network ID</small>
          <strong>{id}</strong>
          <p>Show this at any hospital on Virelia.</p>
          <button className={s.copy} onClick={copy}>
            <Svg d={i.copy} size={16} />
            {copied ? "Copied" : "Copy ID"}
          </button>
        </div>
      </section>

      {error && <p className={s.error}>{error}</p>}

      <section className={s.stats}>
        {stats.map(([value, label, d, href]) => (
          <Link key={label} href={href} className={s.stat}>
            <span className={s.statIcon}>
              <Svg d={d} />
            </span>
            <strong>{data ? value : "–"}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </section>

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Next appointment</h2>
            <Link href="/patient/appointments">See all</Link>
          </div>
          {next ? (
            <div className={s.visit}>
              <div className={s.dateBlock}>
                <b>{new Date(next.starts_at).getDate()}</b>
                <small>
                  {new Date(next.starts_at).toLocaleDateString("en-NG", {
                    month: "short",
                  })}
                </small>
              </div>
              <div>
                <p className={s.big}>{next.doctor_name}</p>
                <p className={s.muted}>
                  {hour(next.starts_at)}, {next.facility_name}
                </p>
              </div>
            </div>
          ) : (
            <div className={s.soft}>
              <p className={s.muted}>No upcoming visits.</p>
              <Link href="/patient/book" className={s.btn}>
                Find a hospital
              </Link>
            </div>
          )}
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Latest lab result</h2>
            <Link href="/patient/labs">See all</Link>
          </div>
          {latest ? (
            <>
              <div className={s.row}>
                <p className={s.big}>{latest.test_name}</p>
                <span
                  className={`${s.badge} ${latest.abnormal ? s.red : s.green}`}
                >
                  {latest.abnormal ? "Needs attention" : "Normal"}
                </span>
              </div>
              <p className={s.muted}>
                {latest.summary}
                <br />
                {latest.hospital}, {day(latest.created_at)}
              </p>
            </>
          ) : (
            <div className={s.soft}>
              <p className={s.muted}>No results yet.</p>
            </div>
          )}
        </div>
      </section>

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Recent records</h2>
            <Link href="/patient/records">See all</Link>
          </div>
          {recent.length === 0 && (
            <p className={s.muted}>Notes from your visits will show here.</p>
          )}
          <ul className={s.mini}>
            {recent.map((r) => (
              <li key={r.id}>
                <span className={s.statIcon}>
                  <Svg d={i.doc} size={18} />
                </span>
                <div>
                  <b>{words(r.kind)}</b>
                  <small>
                    {r.facility_name}, {day(r.created_at)}
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Current medicines</h2>
            <Link href="/patient/prescriptions">See all</Link>
          </div>
          {drugs.length === 0 && (
            <p className={s.muted}>You have no active prescriptions.</p>
          )}
          <ul className={s.mini}>
            {drugs.map((d, n) => (
              <li key={n}>
                <span className={s.statIcon}>
                  <Svg d={i.pill} size={18} />
                </span>
                <div>
                  <b>
                    {d.drug_name} {d.dose}
                  </b>
                  <small>
                    {d.frequency}, {d.duration_days} days
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}