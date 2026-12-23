"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Svg, useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { kinds, type Facility, type HospitalStat, type Network } from "@/lib/admin";
import { day } from "@/lib/format";

const i = {
  hosp: "M4 21V7l8-4 8 4v14M9 21v-5h6v5",
  wait: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  pats: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  docs: "M12 4v16M4 12h16",
  cal: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  ref: "M5 12h14M13 6l6 6-6 6",
  file: "M7 3h7l5 5v13H7zM14 3v5h5",
  stop: "M6 6l12 12M18 6L6 18",
};

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function AdminHome() {
  const me = useMe();
  const [net, setNet] = useState<Network | null>(null);
  const [waiting, setWaiting] = useState<Facility[]>([]);
  const [top, setTop] = useState<HospitalStat[]>([]);
  const [error, setError] = useState("");
  const [hello, setHello] = useState("Welcome");

  useEffect(() => {
    setHello(greet());
    api<{ network: Network }>("/platform/stats")
      .then((d) => setNet(d.network))
      .catch((e: Error) => setError(e.message));
    Promise.all(
      ["pending", "checked"].map((k) =>
        api<{ facilities: Facility[] }>(`/platform/facilities?status=${k}`),
      ),
    )
      .then((r) => setWaiting(r.flatMap((d) => d.facilities ?? [])))
      .catch(() => null);
    api<{ hospitals: HospitalStat[] }>("/platform/stats/hospitals")
      .then((d) => {
        const all = d.hospitals ?? [];
        all.sort((a, b) => b.appointments_30d - a.appointments_30d);
        setTop(all.slice(0, 5));
      })
      .catch(() => null);
  }, []);

  const n = net;
  const stats = [
    [n?.hospitals, "Hospitals live", i.hosp, "/admin/hospitals"],
    [n?.pending, "Waiting for review", i.wait, "/admin/applications"],
    [n?.patients, "Patients", i.pats, "/admin/performance"],
    [n?.doctors, "Doctors", i.docs, "/admin/performance"],
    [n?.appointments_30d, "Visits, last 30 days", i.cal, "/admin/performance"],
    [n?.open_referrals, "Open referrals", i.ref, "/admin/performance"],
    [n?.open_transfers, "Open record transfers", i.file, "/admin/performance"],
    [n?.suspended, "Suspended hospitals", i.stop, "/admin/hospitals"],
  ] as const;

  return (
    <>
      <section className={s.hero}>
        <div>
          <h1>
            {hello}, {me.first_name}
          </h1>
          <p>
            Review new hospitals, help people get back into their accounts and
            watch activity across the network. Patients&apos; medical records
            are never shown here.
          </p>
          <div className={s.btns}>
            <Link href="/admin/applications" className={s.heroBtn}>
              Review applications
            </Link>
            <Link href="/admin/accounts" className={s.heroGhost}>
              Find an account
            </Link>
          </div>
        </div>
        <div className={s.idCard}>
          <small>Patients online</small>
          <strong className={s.nextName}>
            {n ? n.online_patients.toLocaleString() : "–"}
          </strong>
          <p>
            {n
              ? `of ${n.patients.toLocaleString()} patients have their own login`
              : "Loading..."}
          </p>
        </div>
      </section>

      {error && <p className={s.error}>{error}</p>}

      <section className={s.stats}>
        {stats.map(([value, label, d, href]) => (
          <Link key={label} href={href} className={s.stat}>
            <span className={s.statIcon}>
              <Svg d={d} />
            </span>
            <strong>{value === undefined ? "–" : value.toLocaleString()}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </section>

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Waiting for review</h2>
            <Link href="/admin/applications">See all</Link>
          </div>
          {waiting.length === 0 && (
            <p className={s.muted}>No hospitals are waiting.</p>
          )}
          <ul className={s.mini}>
            {waiting.slice(0, 5).map((f) => (
              <li key={f.id}>
                <span className={s.statIcon}>
                  <Svg d={i.hosp} size={18} />
                </span>
                <div>
                  <b>{f.name}</b>
                  <small>
                    {kinds[f.type] ?? f.type}, {f.state}. Applied{" "}
                    {day(f.created_at)}
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Busiest hospitals</h2>
            <Link href="/admin/performance">Full table</Link>
          </div>
          {top.length === 0 && <p className={s.muted}>No hospitals yet.</p>}
          <ul className={s.mini}>
            {top.map((h) => (
              <li key={h.id}>
                <span className={s.statIcon}>
                  <Svg d={i.cal} size={18} />
                </span>
                <div>
                  <b>{h.name}</b>
                  <small>
                    {h.appointments_30d} visits in 30 days, {h.doctors} doctors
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