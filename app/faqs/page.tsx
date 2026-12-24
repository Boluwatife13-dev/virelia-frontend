"use client";

import Link from "next/link";
import { useState } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import s from "@/app/info.module.css";

const faqs: Record<string, [string, string][]> = {
  Patients: [
    [
      "What is a Virelia network ID?",
      "It's your personal ID on the network. Every Virelia hospital uses it to find your record, so your history follows you wherever you're treated.",
    ],
    [
      "Do I need a NIN to sign up?",
      "Yes, to sign up online you need your 11-digit NIN and you must be 18 or older. If you don't have a NIN, any Virelia hospital front desk can register you.",
    ],
    [
      "I was registered at a hospital. How do I get online access?",
      "Ask the front desk for an online access code, then use it on the Claim account page with your network ID.",
    ],
    [
      "Can I add my children?",
      "Yes. A parent or guardian can be linked to a child's record and manage it from their own account. The front desk can register a child for you.",
    ],
    [
      "Does it cost anything?",
      "A Virelia account is free for patients. You pay the hospital for your visit, the same as before. Each doctor's fee is shown before you book.",
    ],
  ],
  Privacy: [
    [
      "Who can see my records?",
      "The doctors treating you at the hospital where the record was made. Another hospital only sees your records if you agree to share them.",
    ],
    [
      "Can Virelia staff read my medical records?",
      "No. Virelia's own team manages hospitals and accounts, but cannot open patients' medical records.",
    ],
    [
      "How do I know who opened my file?",
      "Every time a record is opened, it's logged. Hospitals use this log for audits, and it helps catch anyone opening records they shouldn't.",
    ],
    [
      "What if something in my record is wrong?",
      "You can dispute it from your dashboard. The hospital that made the record reviews it and tells you what they decided.",
    ],
    [
      "Can I delete my account?",
      "Yes, from your dashboard settings. Some medical records may have to be kept for a period required by law, even after your account is closed.",
    ],
  ],
  Hospitals: [
    [
      "How does a hospital join?",
      "Apply online with your licence details, then upload your CAC certificate and state licence. We check them before approving you.",
    ],
    [
      "How long does approval take?",
      "Usually a few working days once both documents are uploaded. You can follow progress on the Track application page.",
    ],
    [
      "Who manages our hospital on Virelia?",
      "The admin named in your application. After approval, they get an invite and can then add doctors and front desk staff.",
    ],
    [
      "How do staff log in?",
      "With their email, password and a 6-digit code from an authenticator app on their phone. They set this up at their first login.",
    ],
    [
      "How do record transfers work?",
      "Your hospital asks for a patient's records. The patient agrees in the app or on paper at your desk, and the hospital holding the records then sends them.",
    ],
  ],
};

export default function Faqs() {
  const [tab, setTab] = useState("Patients");
  const [q, setQ] = useState("");

  const t = q.trim().toLowerCase();
  const list = t
    ? Object.values(faqs)
        .flat()
        .filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(t))
    : faqs[tab];

  return (
    <div className={s.page}>
      <Navbar />
      <section className={s.hero}>
        <span className={s.tag}>FAQs</span>
        <h1>Questions people ask about Virelia</h1>
        <p>
          Quick answers for patients and hospitals. Can&apos;t find yours?{" "}
          <Link href="/contact">Contact us</Link>.
        </p>
        <input
          className={s.search}
          placeholder="Search questions"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </section>

      <section className={s.body}>
        {!t && (
          <div className={s.tabs}>
            {Object.keys(faqs).map((k) => (
              <button
                key={k}
                className={`${s.tab} ${tab === k ? s.on : ""}`}
                onClick={() => setTab(k)}
              >
                {k}
              </button>
            ))}
          </div>
        )}
        {list.length === 0 && (
          <p className={s.empty}>No question matches that. Try another word.</p>
        )}
        <div className={s.faqs}>
          {list.map(([a, b]) => (
            <details key={a} className={s.faq}>
              <summary>{a}</summary>
              <p>{b}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={s.band}>
        <div>
          <h2>Still have a question?</h2>
          <p>Send us a message and we&apos;ll get back to you.</p>
        </div>
        <div className={s.ctas}>
          <Link href="/contact" className={s.main}>
            Contact us
          </Link>
          <Link href="/register" className={s.alt}>
            Create free account
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}