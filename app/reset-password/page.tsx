"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side, tick } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import a from "@/app/auth.module.css";
import { api } from "@/lib/api";
import { strength, words } from "@/lib/auth";
import { query } from "@/lib/desk";

const points = [
  {
    d: "M4 6h16v12H4zM4 7l8 6 8-6",
    title: "Use the newest code",
    text: "If you asked more than once, use the code in the latest email.",
  },
  {
    d: "M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M5 21a7 7 0 0 1 14 0",
    title: "Make it strong",
    text: "At least 8 characters, mixing letters, numbers and a symbol.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "Staff keep their 2FA",
    text: "Your authenticator app or security key stays the same.",
  },
];

export default function Reset() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setEmail(query().get("email") ?? ""), []);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (pw !== f.get("confirm")) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/auth/password/reset", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          code: String(f.get("code")).trim(),
          password: pw,
        }),
      });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  const n = strength(pw);

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Choose a new password"
          text="Enter the code from your email and pick a password you haven't used before."
          points={points}
          foot={
            <>
              No code? <Link href="/forgot-password">Send a new one</Link>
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
                <h2>Password changed</h2>
                <p className={s.lead}>
                  You can now log in with your new password.
                </p>
                <Link href="/login" className={s.btn}>
                  Log in
                </Link>
              </div>
            ) : (
              <>
                <h2>New password</h2>
                <p className={s.lead}>
                  {email ? `We sent a code to ${email}.` : "Enter your email and the code we sent."}
                </p>
                <form className={s.form} onSubmit={save}>
                  <div className={s.grid}>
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
                        required
                      />
                    </label>
                  </div>
                  <label className={s.field}>
                    New password
                    <input
                      className={s.input}
                      type="password"
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                      required
                    />
                    <span className={a.meter}>
                      {[1, 2, 3, 4].map((i) => (
                        <span key={i} className={i <= n ? a.lit : ""} />
                      ))}
                    </span>
                    <small>{pw ? words[n] : "Use letters, numbers and a symbol"}</small>
                  </label>
                  <label className={s.field}>
                    Confirm new password
                    <input
                      className={s.input}
                      type="password"
                      name="confirm"
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />
                  </label>
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <span />
                    <button className={s.btn} disabled={busy}>
                      {busy ? "Saving..." : "Save new password"}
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