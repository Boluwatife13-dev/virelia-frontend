"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import s from "./hospital.module.css";

type Hospital = {
  name: string;
  type: string;
  state: string;
  address: string;
  email: string;
  phone: string;
  doctors: number;
};

const types: Record<string, string> = {
  hospital: "Hospital",
  clinic: "Clinic",
  primary_health_centre: "Health centre",
};

const services = [
  [
    "Book appointments",
    "Choose a doctor and a free time slot online.",
  ],
  [
    "Your records in one place",
    "Visits, diagnoses and notes from every hospital you use.",
  ],
  [
    "Prescriptions and lab results",
    "See what your doctor prescribed and your results when ready.",
  ],
  [
    "Referrals and transfers",
    "Move your records to another hospital with your consent.",
  ],
];

const steps = [
  [
    "Create your account",
    "Sign up with your email and phone in a few minutes.",
  ],
  [
    "Book or walk in",
    "Book online, or register at the front desk on your first visit.",
  ],
  [
    "Get your care",
    "Visit notes, prescriptions and results appear in your account.",
  ],
];

const api = process.env.NEXT_PUBLIC_API_URL;

export default function HospitalView() {
  const { id } = useParams<{ id: string }>();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${api}/facilities/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setHospital(data.hospital);
      })
      .catch((e: Error) => {
        const offline = e.message === "Failed to fetch";
        setError(offline ? "Can't reach the server" : e.message);
      });
  }, [id]);

  let content = <Loading />;
  if (error) content = <Empty text={error} />;
  if (hospital) content = <Details h={hospital} />;

  return (
    <>
      <Navbar />
      {content}
      <Footer />
    </>
  );
}

function Details({ h }: { h: Hospital }) {
  const place = `${h.address}, ${h.state}`;
  const query = encodeURIComponent(`${place}, Nigeria`);
  const map = `https://maps.google.com/maps?q=${query}&output=embed`;
  const doctors = h.doctors === 1 ? "Doctor" : "Doctors";

  const stats = [
    [String(h.doctors), `${doctors} on Virelia`],
    [types[h.type] ?? h.type, "Facility type"],
    [h.state, "State"],
    ["Verified", "Licence checked"],
  ];

  return (
    <main>
      <section className={s.hero}>
        <div>
        <p className={s.crumb}>
          <Link href="/">Home</Link> / <Link href="/hospitals">Hospitals</Link>
        </p>
        <span className={s.badge}>Verified on Virelia</span>
        <h1 className={s.name}>{h.name}</h1>
        <p className={s.place}>{place}</p>
        <div className={s.ctas}>
          <Link href="/login" className={s.primary}>
            Book an appointment
          </Link>
          <a href={`tel:${h.phone}`} className={s.secondary}>
            Call hospital
          </a>
        </div>
        </div>
        <aside className={s.heroCard}>
          <div className={s.cardTop}>
            <span className={s.avatar}>V</span>
            <div>
              <strong>Virelia</strong>
              <span>Connected health records</span>
            </div>
          </div>
          <ul className={s.checks}>
            <li>Book with verified doctors</li>
            <li>One record across every hospital</li>
            <li>Shared only with your consent</li>
            <li>Prescriptions and lab results online</li>
          </ul>
          <Link href="/login" className={s.cardBtn}>
            See available times
          </Link>
        </aside>
      </section>

      <section className={s.stats}>
        {stats.map(([value, label]) => (
          <div key={label} className={s.stat}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className={s.body}>
        <div>
          <h2 className={s.h2}>Care at {h.name}</h2>
          <p className={s.lead}>
            {h.name} is part of the Virelia network. Patients manage
            their care here online, and their records follow them to
            any hospital they visit.
          </p>
          <div className={s.grid}>
            {services.map(([title, text]) => (
              <div key={title} className={s.service}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className={s.side}>
          <div className={s.contact}>
            <h3>Contact</h3>
            <p className={s.label}>Address</p>
            <p>{place}</p>
            <p className={s.label}>Phone</p>
            <a href={`tel:${h.phone}`}>{h.phone}</a>
            <p className={s.label}>Email</p>
            <a href={`mailto:${h.email}`}>{h.email}</a>
          </div>
          <iframe
            className={s.map}
            src={map}
            title={`Map of ${h.name}`}
            loading="lazy"
          />
        </aside>
      </section>

      <section className={s.steps}>
        <h2 className={s.h2}>How to get care here</h2>
        <div className={s.stepRow}>
          {steps.map(([title, text], i) => (
            <div key={title} className={s.step}>
              <span className={s.num}>{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={s.band}>
        <div>
          <h2>Already a patient here?</h2>
          <p>Log in to see your records, prescriptions and visits.</p>
        </div>
        <Link href="/login" className={s.primary}>
          Log in
        </Link>
      </section>
    </main>
  );
}

function Loading() {
  return (
    <main>
      <section className={s.hero}>
        <div className={s.skelSm} />
        <div className={s.skelLg} />
        <div className={s.skelSm} />
      </section>
    </main>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <main className={s.empty}>
      <h1>Hospital not found</h1>
      <p>{text}</p>
      <Link href="/" className={s.primary}>
        Back to home
      </Link>
    </main>
  );
}
