"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import a from "@/app/auth.module.css";
import { api, ApiError } from "@/lib/api";
import { home } from "@/lib/auth";
import { query } from "@/lib/desk";
import { firstKey, signInWithKey } from "@/lib/passkey";

const points = [
  {
    d: "M4 5h16v14H4zM8 9h8M8 13h5",
    title: "One record, every hospital",
    text: "Your visits, results and prescriptions in one place.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "Protected sign-in",
    text: "Hospital staff confirm every login with a code from their phone.",
  },
  {
    d: "M9 12l2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    title: "You stay in control",
    text: "See who opened your records and approve every transfer.",
  },
];

const keyIcon = "M15 7a4 4 0 1 1-3.9 5H9v2H7v2H4v-3l5.1-5.1A4 4 0 0 1 15 7zM16 9h.01";

type Step = { token: string; link?: string };

export default function Login() {
  const router = useRouter();
  const [who, setWho] = useState("patient");
  const [step, setStep] = useState<Step | null>(null);
  const [qr, setQr] = useState("");
  const [waitKey, setWaitKey] = useState(false);
  const [unverified, setUnverified] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (query().get("as") === "staff") setWho("staff");
  }, []);

  useEffect(() => {
    setQr("");
    if (step?.link) {
      QRCode.toDataURL(step.link, { width: 300, margin: 1 })
        .then(setQr)
        .catch(() => setQr(""));
    }
  }, [step]);

  async function done() {
    router.push(await home());
  }

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const body = JSON.stringify({ email, password: f.get("password") });
    setBusy(true);
    setError("");
    setUnverified("");
    try {
      if (who === "patient") {
        await api("/auth/patients/login", { method: "POST", body });
        await done();
        return;
      }
      const d = await api<{
        challenge_token: string;
        totp_link?: string;
        use_security_key?: boolean;
        has_key?: boolean;
      }>("/auth/staff/login", { method: "POST", body });
      if (d.use_security_key) {
        setWaitKey(true);
        await (d.has_key
          ? signInWithKey(d.challenge_token)
          : firstKey(d.challenge_token));
        await done();
        return;
      }
      setStep({ token: d.challenge_token, link: d.totp_link });
    } catch (err) {
      const x = err as ApiError;
      setWaitKey(false);
      if (x.status === 403 && who === "patient") setUnverified(email);
      else if (x.name === "NotAllowedError") {
        setError("The security key request was cancelled. Try again.");
      } else setError(x.message);
    }
    setBusy(false);
  }

  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code")).trim();
    setBusy(true);
    setError("");
    try {
      await api("/auth/staff/verify-2fa", {
        method: "POST",
        body: JSON.stringify({ challenge_token: step?.token, code }),
      });
      await done();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const secret = step?.link
    ? new URL(step.link.replace("otpauth://", "https://")).searchParams.get("secret")
    : "";

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Welcome back"
          text="Log in to see your records, appointments and messages, or to get to work at your hospital."
          points={points}
          foot={
            <>
              Registered at a hospital front desk?{" "}
              <Link href="/claim">Claim your account</Link>
            </>
          }
        />
        <section className={s.main}>
          <div className={s.card}>
            {waitKey ? (
              <div className={a.keyWait}>
                <span className={a.pulse}>
                  <Icon d={keyIcon} size={28} />
                </span>
                <b>Waiting for your security key</b>
                <span>
                  Use Windows Hello, your phone or your security key to finish
                  logging in.
                </span>
              </div>
            ) : step ? (
              <>
                <h2>{step.link ? "Set up your authenticator" : "Enter your code"}</h2>
                <p className={s.lead}>
                  {step.link
                    ? "This is your first login. Link an authenticator app, then enter the 6-digit code it shows."
                    : "Open your authenticator app and enter the 6-digit code for Virelia."}
                </p>
                <form className={s.form} onSubmit={verify}>
                  {step.link && (
                    <div className={a.setup}>
                      {qr ? <img src={qr} alt="QR code for your authenticator app" /> : <span />}
                      <div>
                        <p>
                          Scan this with Google Authenticator, Microsoft
                          Authenticator or a similar app. Can&apos;t scan? Enter
                          this key instead:
                        </p>
                        <code className={a.secret}>{secret}</code>
                      </div>
                    </div>
                  )}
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
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <button
                      type="button"
                      className={s.ghost}
                      onClick={() => {
                        setStep(null);
                        setError("");
                      }}
                    >
                      Back
                    </button>
                    <button className={s.btn} disabled={busy}>
                      {busy ? "Checking..." : "Verify and log in"}
                    </button>
                  </div>
                  <p className={s.note}>
                    Lost your phone? Ask your hospital admin to reset your
                    two-step login.
                  </p>
                </form>
              </>
            ) : (
              <>
                <h2>Log in</h2>
                <p className={s.lead}>Choose how you use Virelia.</p>
                <div className={a.switch}>
                  {[
                    ["patient", "Patient"],
                    ["staff", "Hospital staff"],
                  ].map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      className={who === k ? a.on : ""}
                      onClick={() => {
                        setWho(k);
                        setError("");
                        setUnverified("");
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <form className={s.form} onSubmit={login}>
                  <label className={s.field}>
                    Email
                    <input
                      className={s.input}
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                    />
                  </label>
                  <label className={s.field}>
                    <span className={a.label}>
                      Password
                      <Link href="/forgot-password">Forgot password?</Link>
                    </span>
                    <input
                      className={s.input}
                      type="password"
                      name="password"
                      autoComplete="current-password"
                      required
                    />
                  </label>
                  {unverified && (
                    <p className={s.error}>
                      Please confirm your email first.{" "}
                      <Link href={`/verify-email?email=${encodeURIComponent(unverified)}`}>
                        Enter your code
                      </Link>
                    </p>
                  )}
                  {error && <p className={s.error}>{error}</p>}
                  <div className={s.row}>
                    <p className={s.note}>
                      {who === "patient" ? (
                        <>
                          New here? <Link href="/register">Create an account</Link>
                        </>
                      ) : (
                        "You'll confirm with your authenticator app next."
                      )}
                    </p>
                    <button className={s.btn} disabled={busy}>
                      {busy ? "Logging in..." : "Log in"}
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