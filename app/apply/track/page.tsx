"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side, tick } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import { api } from "@/lib/api";
import { query } from "@/lib/desk";
import { day } from "@/lib/format";

type Track = {
  name: string;
  status: string;
  rejection_reason: string | null;
  documents: string[];
  created_at: string;
};

const points = [
  {
    d: "M7 3h7l5 5v13H7zM14 3v5h5",
    title: "Submitted",
    text: "We have your application and tracking code.",
  },
  {
    d: "M12 16V4M7 9l5-5 5 5M5 20h14",
    title: "Documents",
    text: "Upload your CAC certificate and state licence.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "Review",
    text: "We confirm your licence, usually within 3 working days.",
  },
];

const docs = [
  ["cac_certificate", "CAC certificate"],
  ["state_licence", "State licence"],
];

export default function TrackPage() {
  const [code, setCode] = useState("");
  const [t, setT] = useState<Track | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function look(c = code) {
    const v = c.trim();
    if (!v) return;
    setError("");
    setBusy("look");
    try {
      setT(await api<Track>(`/facility-applications/${encodeURIComponent(v)}`));
    } catch (e) {
      setT(null);
      setError((e as Error).message);
    }
    setBusy("");
  }

  useEffect(() => {
    const c = query().get("code") ?? "";
    if (c) {
      setCode(c);
      look(c);
    }
  }, []);

  async function upload(kind: string, file?: File) {
    if (!file) return;
    const body = new FormData();
    body.append("kind", kind);
    body.append("file", file);
    setBusy(kind);
    setError("");
    try {
      await api(`/facility-applications/${code.trim()}/documents`, {
        method: "POST",
        body,
      });
      await look();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy("");
  }

  const has = (k: string) => t?.documents.includes(k) ?? false;
  const both = docs.every(([k]) => has(k));
  const final = t && ["approved", "rejected"].includes(t.status);

  const stages = t
    ? [
        ["Application submitted", day(t.created_at), "past"],
        [
          "Documents uploaded",
          both ? "Both documents received" : "Waiting for your documents",
          both ? "past" : "now",
        ],
        [
          "Licence check",
          final ? "Done" : both ? "Our team is checking your licence" : "Starts once documents are in",
          final ? "past" : both ? "now" : "",
        ],
        t.status === "rejected"
          ? ["Not approved", t.rejection_reason ?? "", "bad"]
          : [
              "Approved",
              t.status === "approved"
                ? "Your admin has been emailed an invite to set up their account"
                : "You'll get an email when you're approved",
              t.status === "approved" ? "past" : "",
            ],
      ]
    : [];

  function go(e: FormEvent) {
    e.preventDefault();
    look();
  }

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Track your application"
          text="Enter the tracking code you got when you applied to see where things stand."
          points={points}
          foot={
            <>
              Haven&apos;t applied yet? <Link href="/apply">Apply to join</Link>
            </>
          }
        />
        <section className={s.main}>
          <div className={s.card}>
            <h2>{t ? t.name : "Find your application"}</h2>
            <p className={s.lead}>
              {t
                ? `Applied on ${day(t.created_at)}`
                : "Your tracking code is on the screen you saw after applying."}
            </p>
            <form className={s.form} onSubmit={go}>
              <div className={s.row}>
                <input
                  className={`${s.input} ${s.grow}`}
                  placeholder="Tracking code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
                <button className={s.btn} disabled={busy === "look"}>
                  {busy === "look" ? "Checking..." : "Check status"}
                </button>
              </div>
            </form>
            {error && (
              <>
                <p />
                <p className={s.error}>{error}</p>
              </>
            )}

            {t && (
              <>
                <ol className={s.timeline}>
                  {stages.map(([title, text, cls], i) => (
                    <li key={title} className={cls ? s[cls] : ""}>
                      <span className={s.dot}>
                        {cls === "past" ? <Icon d={tick} size={16} /> : cls === "bad" ? "!" : i + 1}
                      </span>
                      <div>
                        <b>{title}</b>
                        <small>{text}</small>
                      </div>
                    </li>
                  ))}
                </ol>

                {!final && (
                  <div className={s.drops}>
                    {docs.map(([k, label]) => (
                      <label key={k} className={`${s.drop} ${has(k) ? s.dropOk : ""}`}>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => upload(k, e.target.files?.[0])}
                        />
                        <span className={s.dropIcon}>
                          <Icon d={has(k) ? tick : "M12 16V4M7 9l5-5 5 5M5 20h14"} />
                        </span>
                        <b>{label}</b>
                        <small>
                          {busy === k
                            ? "Uploading..."
                            : has(k)
                              ? "Received. Click to replace"
                              : "PDF, JPG or PNG, up to 5 MB"}
                        </small>
                      </label>
                    ))}
                  </div>
                )}

                {t.status === "rejected" && (
                  <div className={s.row}>
                    <p className={s.note}>
                      Fix the problem above, then apply again.
                    </p>
                    <Link href="/apply" className={s.btn}>
                      Apply again
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}