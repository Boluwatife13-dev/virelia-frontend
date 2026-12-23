"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side, tick } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import { api } from "@/lib/api";
import { phone, query } from "@/lib/desk";

const points = [
  {
    d: "M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M5 21a7 7 0 0 1 14 0",
    title: "Set your password",
    text: "Choose a password and add your phone number.",
  },
  {
    d: "M7 4h10v16H7zM11 17h2",
    title: "Link your authenticator app",
    text: "At your first login, scan the code with Google Authenticator or a similar app.",
  },
  {
    d: "M4 12h16M12 4l8 8-8 8",
    title: "Start working",
    text: "See your patients, appointments and tasks for your hospital.",
  },
];

export default function AcceptInvite() {
  const [token, setToken] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setToken(query().get("token") ?? ""), []);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("password") !== f.get("confirm")) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/staff/invites/accept", {
        method: "POST",
        body: JSON.stringify({
          token,
          phone: phone(String(f.get("phone")).trim()),
          password: f.get("password"),
        }),
      });
      setDone(true);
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
          title="Welcome to the team"
          text="Your hospital has invited you to Virelia. Set up your account to start seeing patients and records."
          points={points}
          foot={
            <>
              Problem with your invite? Ask your hospital admin to send a new
              one, or <Link href="/contact">contact us</Link>.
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
                <h2>Your account is ready</h2>
                <p className={s.lead}>
                  Log in with your email and new password. The first time, we
                  show a code to scan with your authenticator app.
                </p>
                <Link href="/login" className={s.btn}>
                  Log in
                </Link>
              </div>
            ) : token === "" ? (
              <div className={s.done}>
                <h2>This link is incomplete</h2>
                <p className={s.lead}>
                  Open the link straight from your invite email. If it still
                  doesn&apos;t work, ask your hospital admin for a new invite.
                </p>
              </div>
            ) : (
              <>
                <h2>Set up your account</h2>
                <p className={s.lead}>This takes less than a minute.</p>
                <form className={s.form} onSubmit={send}>
                  <label className={s.field}>
                    Phone number
                    <input
                      className={s.input}
                      name="phone"
                      placeholder="08012345678"
                      required
                    />
                  </label>
                  <div className={s.grid}>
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
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <span />
                    <button className={s.btn} disabled={busy || token === null}>
                      {busy ? "Creating..." : "Create my account"}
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