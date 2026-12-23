"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Svg, useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { deskDay } from "@/lib/desk";
import { hour, iso, words } from "@/lib/format";
import { tones, type Appointment, type LabOrder } from "@/lib/types";

const i = {
  cal: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  in: "M5 12l5 5L20 7",
  wait: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  lab: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
};

const actions = [
  ["Register a patient", "/desk/patients?new=1", "M12 5v14M5 12h14"],
  ["Book a visit", "/desk/book", i.cal],
  ["Lab queue", "/desk/labs", i.lab],
  ["Pharmacy", "/desk/pharmacy", "M9 3h6v4H9zM6 7h12v14H6z"],
];

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function DeskHome() {
  const me = useMe();
  const [list, setList] = useState<Appointment[] | null>(null);
  const [labs, setLabs] = useState<LabOrder[]>([]);
  const [error, setError] = useState("");
  const [hello, setHello] = useState("Welcome");

  useEffect(() => {
    setHello(greet());
    deskDay(iso(new Date()))
      .then(setList)
      .catch((e: Error) => setError(e.message));
    api<{ labs: LabOrder[] }>("/labs?status=ordered")
      .then((d) => setLabs(d.labs ?? []))
      .catch(() => null);
  }, []);

  const all = list ?? [];
  const booked = all.filter((a) => a.status === "booked");
  const arrived = all.filter((a) => a.status === "checked_in");
  const coming = booked.filter(
    (a) => new Date(a.starts_at).getTime() > Date.now() - 30 * 60000,
  );

  const stats = [
    [all.filter((a) => a.status !== "cancelled").length, "Visits today", i.cal],
    [booked.length, "Still to arrive", i.wait],
    [arrived.length, "Checked in", i.in],
    [labs.length, "Lab samples to take", i.lab],
  ] as const;

  return (
    <>
      <section className={s.hero}>
        <div>
          <h1>
            {hello}, {me.first_name}
          </h1>
          <p>
            Check patients in, book visits, take lab samples and hand out
            medicines, all from here.
          </p>
          <div className={s.btns}>
            <Link href="/desk/appointments" className={s.heroBtn}>
              Today&apos;s arrivals
            </Link>
            <Link href="/desk/patients?new=1" className={s.heroGhost}>
              Register a patient
            </Link>
          </div>
        </div>
        <div className={s.idCard}>
          <small>Next to arrive</small>
          {coming[0] ? (
            <>
              <strong className={s.nextName}>{coming[0].patient_name}</strong>
              <p>
                {hour(coming[0].starts_at)} with {coming[0].doctor_name}
              </p>
              <Link href="/desk/appointments" className={s.copy}>
                Check in
              </Link>
            </>
          ) : (
            <p>No one else is expected today.</p>
          )}
        </div>
      </section>

      {error && <p className={s.error}>{error}</p>}

      <section className={s.stats}>
        {stats.map(([value, label, d]) => (
          <div key={label} className={s.stat}>
            <span className={s.statIcon}>
              <Svg d={d} />
            </span>
            <strong>{list ? value : "–"}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Today at a glance</h2>
            <Link href="/desk/appointments">See all</Link>
          </div>
          {list && all.length === 0 && (
            <p className={s.muted}>No visits booked for today.</p>
          )}
          <ul className={s.timeline}>
            {all.slice(0, 6).map((a) => (
              <li key={a.id}>
                <time>{hour(a.starts_at)}</time>
                <div className={s.tlBody}>
                  <div>
                    <b>{a.patient_name}</b>
                    <small>{a.doctor_name}</small>
                  </div>
                  <span className={`${s.badge} ${s[tones[a.status]] ?? ""}`}>
                    {words(a.status)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Lab samples waiting</h2>
            <Link href="/desk/labs">Open lab</Link>
          </div>
          {labs.length === 0 && <p className={s.muted}>No samples waiting.</p>}
          <ul className={s.mini}>
            {labs.slice(0, 5).map((l) => (
              <li key={l.id}>
                <span className={s.statIcon}>
                  <Svg d={i.lab} size={18} />
                </span>
                <div>
                  <b>{l.test_name}</b>
                  <small>
                    {l.patient_name}
                    {l.urgency === "urgent" ? ", urgent" : ""}
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.actions}>
        {actions.map(([label, href, d]) => (
          <Link key={label} href={href} className={s.action}>
            <span>
              <Svg d={d} />
            </span>
            {label}
          </Link>
        ))}
      </section>
    </>
  );
}