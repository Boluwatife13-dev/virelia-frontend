"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, tick } from "@/components/Onboard";
import s from "./home.module.css";

type Hospital = {
  id: string;
  name: string;
  type: string;
  state: string;
  doctors: number;
};

const kinds: Record<string, string> = {
  hospital: "Hospital",
  clinic: "Clinic",
  primary_health_centre: "Health centre",
};

const shield = "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z";
const lab = "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3";
const cal = "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z";
const pill = "M9 3h6v4H9zM6 7h12v14H6zM12 11v6M9 14h6";

const steps = [
  {
    title: "Get your network ID",
    text: "Sign up with your NIN, or register at any Virelia hospital front desk. You get one ID for life.",
  },
  {
    title: "Visit any Virelia hospital",
    text: "Book online or walk in. Your doctor adds notes, prescriptions and lab results to your record.",
  },
  {
    title: "Take your record with you",
    text: "When another hospital needs your history, you approve it on your phone and it moves safely.",
  },
];

const patients = [
  "Book visits with verified doctors",
  "See lab results, prescriptions and visit notes",
  "Approve or refuse every record request",
  "Manage your children's records",
];

const hospitals = [
  "Receive records from other hospitals in minutes",
  "Send and accept referrals with the patient's consent",
  "Front desk, lab and pharmacy in one place",
  "Every record view logged for audits",
];

export default function Home() {
  const [list, setList] = useState<Hospital[] | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/facilities`)
      .then((r) => r.json())
      .then((d) => setList(d.hospitals ?? []))
      .catch(() => setList([]));
  }, []);

  const all = list ?? [];
  const doctors = all.reduce((n, h) => n + h.doctors, 0);
  const states = new Set(all.map((h) => h.state)).size;
  const n = (v: number) => (list ? v.toLocaleString() : "–");

  return (
    <div className={s.page}>
      <Navbar />

      <section className={s.hero}>
        <div>
          <span className={s.tag}>
            <i />
            Connected health records for Nigeria
          </span>
          <h1>Your health record, at every hospital you visit</h1>
          <p>
            Virelia links hospitals across Nigeria so your history goes with
            you. Nothing moves without your consent, and you can see who opened
            your file.
          </p>
          <div className={s.ctas}>
            <Link href="/register" className={s.main}>
              Create free account
            </Link>
            <Link href="/hospitals" className={s.alt}>
              Find a hospital
            </Link>
          </div>
          <div className={s.trust}>
            <span>
              <Icon d={shield} size={18} />
              Verified hospitals only
            </span>
            <span>
              <Icon d={tick} size={18} />
              Your consent every time
            </span>
          </div>
        </div>

        <div className={s.stage}>
          <div className={s.phone}>
            <div className={s.idCard}>
              <small>Virelia network ID</small>
              <strong>VR-7K2M-9QXA</strong>
              <div>
                <span>Nifemi Adedipe</span>
                <span>Lagos</span>
              </div>
            </div>
            <div className={s.rows}>
              <div className={s.rowItem}>
                <span className={s.dot}>
                  <Icon d={cal} size={18} />
                </span>
                <div>
                  <b>Dr. Kemi Balogun</b>
                  <small>Cardiology, Friday 10:30</small>
                </div>
              </div>
              <div className={s.rowItem}>
                <span className={s.dot}>
                  <Icon d={lab} size={18} />
                </span>
                <div>
                  <b>Full blood count</b>
                  <small>Result ready, all normal</small>
                </div>
              </div>
              <div className={s.rowItem}>
                <span className={s.dot}>
                  <Icon d={pill} size={18} />
                </span>
                <div>
                  <b>Amlodipine 5mg</b>
                  <small>Once daily, 30 days</small>
                </div>
              </div>
            </div>
          </div>
          <div className={s.ask}>
            <p>Lagos Heart Centre is asking for your records</p>
            <small>For your cardiology referral. Do you agree to share them?</small>
            <div className={s.askBtns}>
              <span>Allow</span>
              <span>Decline</span>
            </div>
          </div>
        </div>
      </section>

      <section className={s.stats}>
        <div>
          <strong>{n(all.length)}</strong>
          <span>Verified hospitals</span>
        </div>
        <div>
          <strong>{n(doctors)}</strong>
          <span>Doctors on the network</span>
        </div>
        <div>
          <strong>{n(states)}</strong>
          <span>States covered</span>
        </div>
        <div>
          <strong>1</strong>
          <span>Record for life</span>
        </div>
      </section>

      <section className={s.section}>
        <h2>How Virelia works</h2>
        <p className={s.lead}>
          No more carrying folders between hospitals or repeating the same
          tests. Three steps, and your history follows you.
        </p>
        <div className={s.steps}>
          {steps.map((x) => (
            <div key={x.title} className={s.step}>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={s.section}>
        <div className={s.split}>
          <div className={s.side}>
            <p className={s.kicker}>For patients</p>
            <h3>Everything about your health, in one account</h3>
            <ul>
              {patients.map((x) => (
                <li key={x}>
                  <Icon d={tick} size={18} />
                  {x}
                </li>
              ))}
            </ul>
            <div className={s.ctas}>
              <Link href="/register" className={s.main}>
                Sign up
              </Link>
              <Link href="/claim" className={s.alt}>
                I registered at a hospital
              </Link>
            </div>
          </div>
          <div className={`${s.side} ${s.dark}`}>
            <p className={s.kicker}>For hospitals</p>
            <h3>Run your hospital on a connected network</h3>
            <ul>
              {hospitals.map((x) => (
                <li key={x}>
                  <Icon d={tick} size={18} />
                  {x}
                </li>
              ))}
            </ul>
            <div className={s.ctas}>
              <Link href="/apply" className={s.main}>
                Apply to join
              </Link>
              <Link href="/login?as=staff" className={s.alt}>
                Staff log in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {all.length > 0 && (
        <section className={s.section}>
          <h2>Hospitals on Virelia</h2>
          <p className={s.lead}>
            Every hospital is checked against its state licence before it
            joins.
          </p>
          <div className={s.grid}>
            {all.slice(0, 3).map((h) => (
              <Link key={h.id} href={`/hospitals/${h.id}`} className={s.card}>
                <div className={s.cardTop}>
                  <span className={s.avatar}>{h.name[0]}</span>
                  <div>
                    <b>{h.name}</b>
                    <small>
                      {kinds[h.type] ?? h.type}, {h.state}
                    </small>
                  </div>
                </div>
                <p>
                  {h.doctors} {h.doctors === 1 ? "doctor" : "doctors"}
                </p>
              </Link>
            ))}
          </div>
          <p className={s.more}>
            <Link href="/hospitals">See all hospitals</Link>
          </p>
        </section>
      )}

      <section className={s.band}>
        <div>
          <h2>Start your connected health record today</h2>
          <p>Free for patients. It takes about two minutes.</p>
        </div>
        <div className={s.ctas}>
          <Link href="/register" className={s.main}>
            Create free account
          </Link>
          <Link href="/login" className={s.alt}>
            Log in
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}