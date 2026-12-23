"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Svg, useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day } from "@/lib/format";
import {
  roles,
  stars,
  type Dispute,
  type HReferral,
  type HTransfer,
  type Member,
  type Profile,
  type Rating,
} from "@/lib/hospital";

const i = {
  staff: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  out: "M5 12h14M13 6l6 6-6 6",
  in: "M19 12H5M11 6l-6 6 6 6",
  file: "M7 3h7l5 5v13H7zM14 3v5h5",
  warn: "M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
};

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function get<T>(path: string, key: string) {
  return api<Record<string, T[]>>(path)
    .then((d) => d[key] ?? [])
    .catch(() => null);
}

export default function HospitalHome() {
  const me = useMe();
  const [hello, setHello] = useState("Welcome");
  const [info, setInfo] = useState<Profile | null>(null);
  const [staff, setStaff] = useState<Member[] | null>(null);
  const [out, setOut] = useState<HReferral[] | null>(null);
  const [inc, setInc] = useState<HReferral[] | null>(null);
  const [asks, setAsks] = useState<HTransfer[] | null>(null);
  const [disputes, setDisputes] = useState<Dispute[] | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);

  useEffect(() => {
    setHello(greet());
    api<{ hospital: Profile }>("/hospital/profile")
      .then((d) => setInfo(d.hospital))
      .catch(() => null);
    get<Member>("/staff", "staff").then(setStaff);
    get<HReferral>("/referrals/outgoing", "referrals").then(setOut);
    get<HReferral>("/referrals/incoming", "referrals").then(setInc);
    get<HTransfer>("/transfers", "transfers").then(setAsks);
    get<Dispute>("/hospital/disputes", "disputes").then(setDisputes);
    get<Rating>("/hospital/ratings", "ratings").then((r) =>
      setRatings((r ?? []).slice(0, 5)),
    );
  }, []);

  const active = (staff ?? []).filter((m) => m.status === "active");
  const doctors = active.filter((m) => m.role === "doctor").length;
  const n = (v: unknown[] | null) => (v ? v.length : "–");
  const left = info
    ? Math.ceil((new Date(info.licence_expires_at).getTime() - Date.now()) / 864e5)
    : 999;

  const stats = [
    [n(active), "Active staff", i.staff, "/hospital/staff"],
    [n(out), "Referrals to send", i.out, "/hospital/referrals"],
    [n(inc), "Referrals to answer", i.in, "/hospital/referrals?tab=in"],
    [n(asks), "Record requests", i.file, "/hospital/transfers"],
  ] as const;

  const todo = [
    [out?.length, "Referrals ready to send", "/hospital/referrals"],
    [inc?.length, "Referrals to accept or decline", "/hospital/referrals?tab=in"],
    [asks?.length, "Hospitals asking for records", "/hospital/transfers"],
    [disputes?.length, "Records patients disputed", "/hospital/disputes"],
  ].filter(([c]) => Number(c) > 0) as [number, string, string][];

  return (
    <>
      <section className={s.hero}>
        <div>
          <h1>
            {hello}, {me.first_name}
          </h1>
          <p>
            Run {info ? info.name : "your hospital"} on Virelia: manage staff,
            answer referrals and record requests, and keep your details up to
            date.
          </p>
          <div className={s.btns}>
            <Link href="/hospital/staff?invite=1" className={s.heroBtn}>
              Invite staff
            </Link>
            <Link href="/hospital/referrals" className={s.heroGhost}>
              Referrals
            </Link>
          </div>
        </div>
        <div className={s.idCard}>
          <small>Your hospital</small>
          <strong className={s.nextName}>{info ? info.name : "–"}</strong>
          <p>
            {info
              ? `${doctors} doctors. Licence valid until ${day(info.licence_expires_at)}`
              : "Loading..."}
          </p>
          <Link href="/hospital/profile" className={s.copy}>
            Edit details
          </Link>
        </div>
      </section>

      {left < 60 && (
        <p className={s.error}>
          {left < 0
            ? "Your licence has expired. Update it on the hospital profile page."
            : `Your licence expires in ${left} days. Update it on the hospital profile page when you renew.`}
        </p>
      )}

      <section className={s.stats}>
        {stats.map(([value, label, d, href]) => (
          <Link key={label} href={href} className={s.stat}>
            <span className={s.statIcon}>
              <Svg d={d} />
            </span>
            <strong>{value}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </section>

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Needs your attention</h2>
          </div>
          {todo.length === 0 && (
            <p className={s.muted}>You&apos;re all caught up.</p>
          )}
          <ul className={s.mini}>
            {todo.map(([c, text, href]) => (
              <li key={href + text}>
                <span className={s.statIcon}>
                  <Svg d={i.warn} size={18} />
                </span>
                <div className={s.grow}>
                  <b>{text}</b>
                  <small>{c} waiting</small>
                </div>
                <Link href={href} className={s.ghost}>
                  Open
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Top rated doctors</h2>
            <Link href="/hospital/ratings">All ratings</Link>
          </div>
          {ratings.length === 0 && (
            <p className={s.muted}>No ratings yet.</p>
          )}
          <ul className={s.mini}>
            {ratings.map((r) => (
              <li key={r.doctor_id}>
                <span className={s.statIcon}>
                  <Svg d={i.star} size={18} />
                </span>
                <div>
                  <b>{r.name}</b>
                  <small>
                    <span className={s.starRow}>{stars(r.average)}</span> {r.average.toFixed(1)} from {r.count}{" "}
                    {r.count === 1 ? "visit" : "visits"}
                  </small>
                </div>
              </li>
            ))}
          </ul>
          {staff && active.length > 0 && (
            <p className={s.muted}>
              Your team:{" "}
              {Object.entries(roles)
                .map(([k, l]) => `${l} ${active.filter((m) => m.role === k).length}`)
                .join(", ")}
            </p>
          )}
        </div>
      </section>
    </>
  );
}