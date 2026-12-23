"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side, tick } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import { api } from "@/lib/api";
import { phone } from "@/lib/desk";

const points = [
  {
    d: "M4 5h16v14H4zM8 9h8M8 13h5",
    title: "Your records are already here",
    text: "Everything from your visits at the front desk is waiting in your account.",
  },
  {
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
    title: "Book and follow up online",
    text: "Book visits, see results and message your doctor from your phone.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "You decide who sees what",
    text: "Approve or refuse every request to share your records.",
  },
];

export default function Claim() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("password") !== v("confirm")) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/auth/patients/claim", {
        method: "POST",
        body: JSON.stringify({
          network_id: v("network_id").toUpperCase(),
          code: v("code"),
          email: v("email"),
          phone: phone(v("phone")),
          password: f.get("password"),
          accept_terms: f.get("terms") === "on",
        }),
      });
      setEmail(v("email"));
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
          title="Claim your Virelia account"
          text="Registered at a hospital front desk? Use the access code they gave you to get online access to your records."
          points={points}
          foot={
            <>
              No code? Ask the front desk at your hospital for an online
              access code. New to Virelia? <Link href="/register">Sign up</Link>
            </>
          }
        />
        <section className={s.main}>
          <div className={s.card}>
            {email ? (
              <div className={s.done}>
                <span className={s.tick}>
                  <Icon d={tick} size={28} />
                </span>
                <h2>Check your email</h2>
                <p className={s.lead}>
                  We sent a code to {email}. Enter it to confirm your email,
                  then log in.
                </p>
                <Link href={`/verify-email?email=${encodeURIComponent(email)}`} className={s.btn}>
                  Enter my code
                </Link>
              </div>
            ) : (
              <>
                <h2>Get online access</h2>
                <p className={s.lead}>
                  You need your network ID and the 8-digit code from the front
                  desk.
                </p>
                <form className={s.form} onSubmit={send}>
                  <div className={s.grid}>
                    <label className={s.field}>
                      Network ID
                      <input
                        className={s.input}
                        name="network_id"
                        placeholder="VR-7K2M-9QXA"
                        required
                      />
                    </label>
                    <label className={s.field}>
                      Access code
                      <input
                        className={`${s.input} ${s.code}`}
                        name="code"
                        inputMode="numeric"
                        pattern="\d{8}"
                        maxLength={8}
                        placeholder="00000000"
                        required
                      />
                    </label>
                    <label className={s.field}>
                      Email
                      <input
                        className={s.input}
                        type="email"
                        name="email"
                        required
                      />
                    </label>
                    <label className={s.field}>
                      Phone number
                      <input
                        className={s.input}
                        name="phone"
                        placeholder="08012345678"
                        required
                      />
                    </label>
                    <label className={s.field}>
                      Password
                      <input
                        className={s.input}
                        type="password"
                        name="password"
                        placeholder="At least 8 characters"
                        minLength={8}
                        required
                      />
                    </label>
                    <label className={s.field}>
                      Confirm password
                      <input
                        className={s.input}
                        type="password"
                        name="confirm"
                        minLength={8}
                        required
                      />
                    </label>
                  </div>
                  <label className={s.check}>
                    <input type="checkbox" name="terms" required />
                    <span>
                      I agree to the <Link href="/terms">terms of use</Link>{" "}
                      and <Link href="/privacy">privacy policy</Link>.
                    </span>
                  </label>
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <p className={s.note}>
                      Already have a login? <Link href="/login">Log in</Link>
                    </p>
                    <button className={s.btn} disabled={busy}>
                      {busy ? "Checking..." : "Claim my account"}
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