"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import s from "./hospitals.module.css";

type Hospital = {
  id: string;
  name: string;
  type: string;
  state: string;
  address: string;
  doctors: number;
};

const types: Record<string, string> = {
  hospital: "Hospital",
  clinic: "Clinic",
  primary_health_centre: "Health centre",
};

const icon = (d: string) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

const reasons = [
  {
    d: "M4 5h16v14H4zM8 9h8M8 13h5",
    title: "One record everywhere",
    text: "Your visits, results and prescriptions follow you to every Virelia hospital.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "You control who sees it",
    text: "Nothing moves between hospitals without your consent, and you can see who opened your file.",
  },
  {
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
    title: "Book and follow up online",
    text: "Pick a time with your doctor, chat after the visit and get results in your account.",
  },
];

const api = process.env.NEXT_PUBLIC_API_URL;

export default function Hospitals() {
  const [list, setList] = useState<Hospital[] | null>(null);
  const [query, setQuery] = useState("");
  const [state, setState] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${api}/facilities`)
      .then((res) => res.json())
      .then((data) => setList(data.hospitals ?? []))
      .catch(() => setError("Can't reach the server"));
  }, []);

  const all = list ?? [];
  const states = [...new Set(all.map((h) => h.state))].sort();
  const doctors = all.reduce((n, h) => n + h.doctors, 0);
  const q = query.toLowerCase();

  const shown = all.filter(
    (h) =>
      (state === "All" || h.state === state) &&
      (h.name.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q)),
  );

  let content = <p className={s.note}>Loading hospitals...</p>;
  if (error) content = <p className={s.note}>{error}</p>;
  if (list && shown.length === 0) {
    content = <p className={s.note}>No hospital matches your search.</p>;
  }
  if (shown.length > 0) {
    content = (
      <section className={s.list}>
        {shown.map((h) => (
          <Link key={h.id} href={`/hospitals/${h.id}`} className={s.card}>
            <div className={s.top}>
              <span className={s.avatar}>{h.name[0]}</span>
              <div>
                <h2>{h.name}</h2>
                <span>{types[h.type] ?? h.type}</span>
              </div>
            </div>
            <p className={s.where}>
              {h.address}, {h.state}
            </p>
            <div className={s.foot}>
              <span>
                {h.doctors} {h.doctors === 1 ? "doctor" : "doctors"}
              </span>
              <b>View hospital</b>
            </div>
          </Link>
        ))}
      </section>
    );
  }

  return (
    <>
      <Navbar />
      <section className={s.hero}>
        <div>
          <h1>Find a hospital on Virelia</h1>
          <p>Every hospital here is verified and shares records safely.</p>
          <input
            className={s.search}
            placeholder="Search by hospital name or state"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className={s.states}>
            {["All", ...states].map((name) => (
              <button
                key={name}
                className={`${s.state} ${state === name ? s.on : ""}`}
                onClick={() => setState(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <aside className={s.summary}>
          <p className={s.sumTitle}>Virelia network</p>
          <div className={s.sumGrid}>
            <div>
              <strong>{all.length}</strong>
              <span>Hospitals</span>
            </div>
            <div>
              <strong>{doctors}</strong>
              <span>Doctors</span>
            </div>
            <div>
              <strong>{states.length}</strong>
              <span>States</span>
            </div>
          </div>
          <div className={s.sumCta}>
            <p>Run a hospital or clinic?</p>
            <Link href="/apply">Apply to join</Link>
          </div>
        </aside>
      </section>
      {content}
      <section className={s.why}>
        <h2>Why patients use Virelia</h2>
        <p className={s.whyLead}>
          A connected health record that works across every hospital on
          the network.
        </p>
        <div className={s.tiles}>
          {reasons.map((r) => (
            <div key={r.title} className={s.tile}>
              <span className={s.tileIcon}>{icon(r.d)}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className={s.join}>
        <div>
          <h2>Bring your hospital onto Virelia</h2>
          <p>
            Share records safely with other hospitals and give your
            patients one connected record.
          </p>
        </div>
        <div className={s.joinBtns}>
          <Link href="/apply" className={s.joinMain}>
            Apply to join
          </Link>
          <Link href="/contact" className={s.joinAlt}>
            Talk to us
          </Link>
        </div>
      </section>
      <Footer />
    </>
  );
}