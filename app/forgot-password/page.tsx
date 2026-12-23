"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import { api } from "@/lib/api";

const points = [
  {
    d: "M4 6h16v12H4zM4 7l8 6 8-6",
    title: "Get a code by email",
    text: "We send a 6-digit code to the email on your account.",
  },
  {
    d: "M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M5 21a7 7 0 0 1 14 0",
    title: "Choose a new password",
    text: "Enter the code and your new password on the next page.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "Codes expire quickly",
    text: "Use your code soon. If it runs out, ask for a new one.",
  },
];

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/auth/password/forgot", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Forgot your password?"
          text="It happens. Reset it in two quick steps. This works for patients and hospital staff."
          points={points}
          foot={
            <>
              Remembered it? <Link href="/login">Log in</Link>
            </>
          }
        />
        <section className={s.main}>
          <div className={s.card}>
            {sent ? (
              <div className={s.done}>
                <span className={s.tick}>
                  <Icon d="M4 6h16v12H4zM4 7l8 6 8-6" size={28} />
                </span>
                <h2>Check your email</h2>
                <p className={s.lead}>
                  If {email} has a Virelia account, a 6-digit code is on its
                  way. Use it to choose a new password.
                </p>
                <Link
                  href={`/reset-password?email=${encodeURIComponent(email.trim())}`}
                  className={s.btn}
                >
                  Enter my code
                </Link>
              </div>
            ) : (
              <>
                <h2>Reset your password</h2>
                <p className={s.lead}>
                  Enter the email you use to log in.
                </p>
                <form className={s.form} onSubmit={send}>
                  <label className={s.field}>
                    Email
                    <input
                      className={s.input}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </label>
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <Link href="/login" className={s.ghost}>
                      Back to log in
                    </Link>
                    <button className={s.btn} disabled={busy}>
                      {busy ? "Sending..." : "Send code"}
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