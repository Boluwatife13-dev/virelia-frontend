"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Side } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import a from "@/app/auth.module.css";
import { api } from "@/lib/api";
import { strength, words } from "@/lib/auth";
import { phone } from "@/lib/desk";

const states = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

const points = [
  {
    d: "M4 5h16v14H4zM8 9h8M8 13h5",
    title: "Your health record, everywhere",
    text: "One network ID that works at every Virelia hospital.",
  },
  {
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
    title: "Book in a few taps",
    text: "Find a doctor, pick a time and get reminders.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "Private by default",
    text: "Nothing is shared between hospitals unless you agree.",
  },
];

const steps = ["About you", "Contact", "Password"];

function adultMax() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().slice(0, 10);
}

export default function Register() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Record<string, string>>({ sex: "female", state: "Lagos" });
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [max, setMax] = useState("");

  useEffect(() => setMax(adultMax()), []);

  async function next(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = { ...form };
    new FormData(e.currentTarget).forEach((x, k) => {
      v[k] = String(x).trim();
    });
    setForm(v);
    setError("");
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    if (v.password !== v.confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const body: Record<string, unknown> = {
        first_name: v.first_name,
        last_name: v.last_name,
        email: v.email,
        phone: phone(v.phone),
        password: v.password,
        date_of_birth: v.date_of_birth,
        sex: v.sex,
        nin: v.nin,
        state: v.state,
        accept_terms: v.terms === "on",
      };
      if (v.address) body.address = v.address;
      if (v.emergency_contact_name) body.emergency_contact_name = v.emergency_contact_name;
      if (v.emergency_contact_phone) {
        body.emergency_contact_phone = phone(v.emergency_contact_phone);
      }
      await api("/auth/patients/register", {
        method: "POST",
        body: JSON.stringify(body),
      });
      router.push(`/verify-email?email=${encodeURIComponent(v.email)}&new=1`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const f = (k: string) => form[k] ?? "";
  const n = strength(pw);

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Create your Virelia account"
          text="Join in two minutes. You need your NIN and must be 18 or older. Children are added by a parent from their dashboard."
          points={points}
          foot={
            <>
              Already registered at a hospital?{" "}
              <Link href="/claim">Claim your account</Link> instead.
            </>
          }
        />
        <section className={s.main}>
          <div className={s.card}>
            <h2>Sign up</h2>
            <p className={s.lead}>
              Already have an account? <Link href="/login">Log in</Link>
            </p>
            <div className={s.steps}>
              {steps.map((l, i) => (
                <div key={l} className={`${s.step} ${i <= step ? s.stepOn : ""}`}>
                  <div className={s.bar} />
                  <span>
                    {i + 1}. {l}
                  </span>
                </div>
              ))}
            </div>

            <form className={s.form} onSubmit={next} key={step}>
              {step === 0 && (
                <>
                  <div className={s.grid}>
                    <label className={s.field}>
                      First name
                      <input className={s.input} name="first_name" defaultValue={f("first_name")} required />
                    </label>
                    <label className={s.field}>
                      Last name
                      <input className={s.input} name="last_name" defaultValue={f("last_name")} required />
                    </label>
                    <label className={s.field}>
                      Date of birth
                      <input
                        className={s.input}
                        type="date"
                        name="date_of_birth"
                        max={max || undefined}
                        defaultValue={f("date_of_birth")}
                        required
                      />
                    </label>
                    <label className={s.field}>
                      Sex
                      <select className={s.input} name="sex" defaultValue={f("sex")}>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                      </select>
                    </label>
                  </div>
                  <label className={s.field}>
                    NIN <small>Your 11-digit National Identification Number</small>
                    <input
                      className={s.input}
                      name="nin"
                      inputMode="numeric"
                      pattern="\d{11}"
                      maxLength={11}
                      defaultValue={f("nin")}
                      required
                    />
                  </label>
                </>
              )}

              {step === 1 && (
                <>
                  <div className={s.grid}>
                    <label className={s.field}>
                      Email
                      <input className={s.input} type="email" name="email" defaultValue={f("email")} required />
                    </label>
                    <label className={s.field}>
                      Phone number
                      <input
                        className={s.input}
                        name="phone"
                        placeholder="08012345678"
                        defaultValue={f("phone")}
                        required
                      />
                    </label>
                    <label className={s.field}>
                      State
                      <select className={s.input} name="state" defaultValue={f("state")}>
                        {states.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <label className={s.field}>
                      Address <small>Optional</small>
                      <input className={s.input} name="address" defaultValue={f("address")} />
                    </label>
                    <label className={s.field}>
                      Emergency contact <small>Optional</small>
                      <input
                        className={s.input}
                        name="emergency_contact_name"
                        defaultValue={f("emergency_contact_name")}
                      />
                    </label>
                    <label className={s.field}>
                      Their phone <small>Optional</small>
                      <input
                        className={s.input}
                        name="emergency_contact_phone"
                        placeholder="08012345678"
                        defaultValue={f("emergency_contact_phone")}
                      />
                    </label>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <label className={s.field}>
                    Password
                    <input
                      className={s.input}
                      type="password"
                      name="password"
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
                    Confirm password
                    <input
                      className={s.input}
                      type="password"
                      name="confirm"
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />
                  </label>
                  <label className={s.check}>
                    <input type="checkbox" name="terms" required />
                    <span>
                      I agree to the <Link href="/terms">terms of use</Link> and{" "}
                      <Link href="/privacy">privacy policy</Link>.
                    </span>
                  </label>
                </>
              )}

              {error && <p className={s.error}>{error}</p>}

              <div className={s.row}>
                {step > 0 ? (
                  <button type="button" className={s.ghost} onClick={() => setStep(step - 1)}>
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button className={s.btn} disabled={busy}>
                  {step < 2 ? "Continue" : busy ? "Creating..." : "Create account"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}