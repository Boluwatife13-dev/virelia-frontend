"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Svg, useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { chart, day as loadDay, visit } from "@/lib/doctor";
import { hour, iso, words } from "@/lib/format";
import { tones, type Appointment } from "@/lib/types";

const i = {
  cal: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  wait: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  done: "M5 12l5 5L20 7",
  user: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
};

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function DoctorHome() {
  const me = useMe();
  const [list, setList] = useState<Appointment[] | null>(null);
  const [error, setError] = useState("");
  const [hello, setHello] = useState("Welcome");
  const [today, setToday] = useState("");

  useEffect(() => {
    setHello(greet());
    setToday(
      new Date().toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    );
    loadDay(iso(new Date()))
      .then((l) =>
        setList(l.sort((a, b) => a.starts_at.localeCompare(b.starts_at))),
      )
      .catch((e: Error) => setError(e.message));
  }, []);

  const all = list ?? [];
  const active = all.filter((a) => a.status !== "cancelled");
  const waiting = all.filter((a) => a.status === "checked_in");
  const done = all.filter((a) => a.status === "completed");
  const next =
    waiting[0] ??
    all.find(
      (a) =>
        a.status === "booked" && new Date(a.starts_at).getTime() > Date.now(),
    );

  const stats = [
    [active.length, "Visits today", i.cal],
    [waiting.length, "Waiting now", i.wait],
    [done.length, "Completed", i.done],
    [new Set(active.map((a) => a.network_id)).size, "Patients", i.user],
  ] as const;

  return (
    <>
      <section className={s.hero}>
        <div>
          <h1>
            {hello}, Dr. {me.last_name}
          </h1>
          <p>
            {today}.{" "}
            {active.length
              ? `You have ${active.length} visit${active.length > 1 ? "s" : ""} today.`
              : "No visits booked for today yet."}
          </p>
          <div className={s.btns}>
            <Link href="/doctor/appointments" className={s.heroBtn}>
              Today&apos;s list
            </Link>
            <Link href="/doctor/schedule" className={s.heroGhost}>
              My schedule
            </Link>
          </div>
        </div>
        <div className={s.idCard}>
          <small>{waiting[0] ? "Waiting for you" : "Next patient"}</small>
          {next ? (
            <>
              <strong className={s.nextName}>{next.patient_name}</strong>
              <p>
                {hour(next.starts_at)}
                {next.reason ? `, ${next.reason}` : ""}
              </p>
              <Link href={visit(next)} className={s.copy}>
                Start visit
              </Link>
            </>
          ) : (
            <p>Nobody waiting right now.</p>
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

      <div className={s.card}>
        <div className={s.cardHead}>
          <h2>Today&apos;s patients</h2>
          <Link href="/doctor/appointments">See all</Link>
        </div>
        {list && all.length === 0 && (
          <p className={s.muted}>No visits booked for today.</p>
        )}
        <ul className={s.timeline}>
          {all.map((a) => (
            <li key={a.id}>
              <time>{hour(a.starts_at)}</time>
              <div className={s.tlBody}>
                <div>
                  <b>{a.patient_name}</b>
                  <small>
                    {a.network_id}
                    {a.reason ? `, ${a.reason}` : ""}
                  </small>
                </div>
                <div className={s.btns}>
                  <span className={`${s.badge} ${s[tones[a.status]] ?? ""}`}>
                    {words(a.status)}
                  </span>
                  <Link href={chart(a)} className={s.ghost}>
                    Chart
                  </Link>
                  {["booked", "checked_in"].includes(a.status) && (
                    <Link href={visit(a)} className={s.btnSm}>
                      Open visit
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}