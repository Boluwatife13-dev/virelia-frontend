"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side, tick } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import a from "@/app/auth.module.css";
import { api } from "@/lib/api";
import { query } from "@/lib/desk";

const points = [
  {
    d: "M4 6h16v12H4zM4 7l8 6 8-6",
    title: "Check your inbox",
    text: "We sent a 6-digit code to your email. It expires soon.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "Why we ask",
    text: "It proves the email is yours, so only you can reset your password.",
  },
  {
    d: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    title: "No email?",
    text: "Check spam, or ask for a new code below.",
  },
];

export default function VerifyEmail() {
  const [email, setEmail] = useState("");
  const [fresh, setFresh] = useState(false);
  const [done, setDone] = useState(false);
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const q = query();
    setEmail(q.get("email") ?? "");
    setFresh(q.get("new") === "1");
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code")).trim();
    setBusy(true);
    setError("");
    setOk("");
    try {
      await api("/auth/patients/verify-email", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), code }),
      });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  async function resend() {
    if (!email.trim()) {
      setError("Enter your email first.");
      return;
    }
    setError("");
    setOk("");
    try {
      await api("/auth/patients/resend-code", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setOk("A new code is on its way.");
      setWait(60);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Confirm your email"
          text="One last step before you can log in to your Virelia account."
          points={points}
          foot={
            <>
              Wrong email? <Link href="/register">Start again</Link>
            </>
          }
        />
        <section className={s.main}>
          <div className={s.card}>
            {done ? (
              <div className={s.done}>
                <span className={s.tick}>
                  <Icon d={tick} size={28} />
                </span>
                <h2>Email confirmed</h2>
                <p className={s.lead}>
                  Your account is ready. Log in to see your network ID and book
                  your first visit.
                </p>
                <Link href="/login" className={s.btn}>
                  Log in
                </Link>
              </div>
            ) : (
              <>
                <h2>{fresh ? "Account created" : "Enter your code"}</h2>
                <p className={s.lead}>
                  {email
                    ? `Enter the 6-digit code we sent to ${email}.`
                    : "Enter your email and the 6-digit code we sent you."}
                </p>
                <form className={s.form} onSubmit={verify}>
                  <label className={s.field}>
                    Email
                    <input
                      className={s.input}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </label>
                  <label className={s.field}>
                    6-digit code
                    <input
                      className={`${s.input} ${s.code}`}
                      name="code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="\d{6}"
                      maxLength={6}
                      placeholder="000000"
                      autoFocus
                      required
                    />
                  </label>
                  {ok && <p className={s.note}>{ok}</p>}
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <p className={s.note}>
                      No code?{" "}
                      <button type="button" className={a.link} disabled={wait > 0} onClick={resend}>
                        {wait > 0 ? `Send again in ${wait}s` : "Send a new one"}
                      </button>
                    </p>
                    <button className={s.btn} disabled={busy}>
                      {busy ? "Checking..." : "Confirm email"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}