"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon, Side, tick } from "@/components/Onboard";
import s from "@/app/onboard.module.css";
import { api } from "@/lib/api";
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
    d: "M7 3h7l5 5v13H7zM14 3v5h5",
    title: "Apply in minutes",
    text: "Tell us about your hospital, your licence and who will manage it.",
  },
  {
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    title: "We check your licence",
    text: "Our team confirms your documents with the state before approving.",
  },
  {
    d: "M4 12h16M12 4l8 8-8 8",
    title: "Go live on the network",
    text: "Your admin gets an invite, adds staff and starts sharing records.",
  },
];

const steps = ["Hospital", "Licence", "Admin"];

const docs = [
  ["cac_certificate", "CAC certificate"],
  ["state_licence", "State licence"],
];

type Form = Record<string, string>;

function Upload({ code }: { code: string }) {
  const [sent, setSent] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function send(kind: string, file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Each file must be under 5 MB.");
      return;
    }
    const body = new FormData();
    body.append("kind", kind);
    body.append("file", file);
    setBusy(kind);
    setError("");
    try {
      await api(`/facility-applications/${code}/documents`, {
        method: "POST",
        body,
      });
      setSent({ ...sent, [kind]: file.name });
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy("");
  }

  return (
    <>
      <div className={s.drops}>
        {docs.map(([k, label]) => (
          <label key={k} className={`${s.drop} ${sent[k] ? s.dropOk : ""}`}>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => send(k, e.target.files?.[0])}
            />
            <span className={s.dropIcon}>
              <Icon d={sent[k] ? tick : "M12 16V4M7 9l5-5 5 5M5 20h14"} />
            </span>
            <b>{label}</b>
            <small>
              {busy === k
                ? "Uploading..."
                : sent[k] ?? "PDF, JPG or PNG, up to 5 MB"}
            </small>
          </label>
        ))}
      </div>
      {error && <p className={s.error}>{error}</p>}
    </>
  );
}

export default function Apply() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>({ type: "hospital", state: "Lagos" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function keep(e: FormEvent<HTMLFormElement>) {
    const v: Form = { ...form };
    new FormData(e.currentTarget).forEach((x, k) => {
      v[k] = String(x).trim();
    });
    setForm(v);
    return v;
  }

  async function next(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = keep(e);
    setError("");
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      const d = await api<{ tracking_code: string }>("/facilities/apply", {
        method: "POST",
        body: JSON.stringify({
          ...v,
          phone: phone(v.phone),
          director_phone: phone(v.director_phone),
        }),
      });
      setCode(d.tracking_code);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  const f = (k: string) => form[k] ?? "";

  return (
    <>
      <Navbar />
      <main className={s.page}>
        <Side
          title="Bring your hospital onto Virelia"
          text="Join a network of verified hospitals that share patient records safely, with the patient's consent every time."
          points={points}
          foot={
            <>
              Already applied?{" "}
              <Link href="/apply/track">Track your application</Link>
            </>
          }
        />

        <section className={s.main}>
          <div className={s.card}>
            {code ? (
              <div className={s.done}>
                <span className={s.tick}>
                  <Icon d={tick} size={28} />
                </span>
                <h2>Application received</h2>
                <p className={s.lead}>
                  Keep this tracking code. You need it to upload documents and
                  check your status.
                </p>
                <div className={s.ticket}>
                  <small>Your tracking code</small>
                  <strong>{code}</strong>
                  <p className={s.note}>
                    Write it down or take a screenshot.
                  </p>
                </div>
                <p className={s.note}>
                  Now upload your two documents. We start checking once both
                  are in.
                </p>
                <Upload code={code} />
                <Link href={`/apply/track?code=${code}`} className={s.btn}>
                  Track my application
                </Link>
              </div>
            ) : (
              <>
                <h2>Apply to join</h2>
                <p className={s.lead}>
                  Three short steps. Have your licence details ready.
                </p>
                <div className={s.steps}>
                  {steps.map((l, i) => (
                    <div
                      key={l}
                      className={`${s.step} ${i <= step ? s.stepOn : ""}`}
                    >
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
                      <label className={s.field}>
                        Hospital name
                        <input
                          className={s.input}
                          name="name"
                          defaultValue={f("name")}
                          placeholder="Nexo Specialist Hospital"
                          required
                        />
                      </label>
                      <div className={s.grid}>
                        <label className={s.field}>
                          Type
                          <select
                            className={s.input}
                            name="type"
                            defaultValue={f("type")}
                          >
                            <option value="hospital">Hospital</option>
                            <option value="clinic">Clinic</option>
                            <option value="primary_health_centre">
                              Primary health centre
                            </option>
                          </select>
                        </label>
                        <label className={s.field}>
                          State
                          <select
                            className={s.input}
                            name="state"
                            defaultValue={f("state")}
                          >
                            {states.map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <label className={s.field}>
                        Address
                        <input
                          className={s.input}
                          name="address"
                          defaultValue={f("address")}
                          required
                        />
                      </label>
                      <div className={s.grid}>
                        <label className={s.field}>
                          Hospital email
                          <input
                            className={s.input}
                            type="email"
                            name="email"
                            defaultValue={f("email")}
                            required
                          />
                        </label>
                        <label className={s.field}>
                          Hospital phone
                          <input
                            className={s.input}
                            name="phone"
                            defaultValue={f("phone")}
                            placeholder="08012345678"
                            required
                          />
                        </label>
                      </div>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div className={s.grid}>
                        <label className={s.field}>
                          Licence number
                          <input
                            className={s.input}
                            name="licence_number"
                            defaultValue={f("licence_number")}
                            required
                          />
                        </label>
                        <label className={s.field}>
                          Licence expires
                          <input
                            className={s.input}
                            type="date"
                            name="licence_expires_at"
                            defaultValue={f("licence_expires_at")}
                            required
                          />
                        </label>
                      </div>
                      <label className={s.field}>
                        Facility code <small>From your state health ministry</small>
                        <input
                          className={s.input}
                          name="facility_code"
                          defaultValue={f("facility_code")}
                          required
                        />
                      </label>
                      <div className={s.grid}>
                        <label className={s.field}>
                          Medical director
                          <input
                            className={s.input}
                            name="director_name"
                            defaultValue={f("director_name")}
                            placeholder="Dr. Femi Ade"
                            required
                          />
                        </label>
                        <label className={s.field}>
                          Director phone
                          <input
                            className={s.input}
                            name="director_phone"
                            defaultValue={f("director_phone")}
                            placeholder="08012345678"
                            required
                          />
                        </label>
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <p className={s.note}>
                        This person manages your hospital on Virelia. We email
                        them an invite once you&apos;re approved.
                      </p>
                      <div className={s.grid}>
                        <label className={s.field}>
                          First name
                          <input
                            className={s.input}
                            name="admin_first_name"
                            defaultValue={f("admin_first_name")}
                            required
                          />
                        </label>
                        <label className={s.field}>
                          Last name
                          <input
                            className={s.input}
                            name="admin_last_name"
                            defaultValue={f("admin_last_name")}
                            required
                          />
                        </label>
                      </div>
                      <label className={s.field}>
                        Admin email
                        <input
                          className={s.input}
                          type="email"
                          name="admin_email"
                          defaultValue={f("admin_email")}
                          required
                        />
                      </label>
                      <label className={s.check}>
                        <input type="checkbox" required />
                        I confirm these details are correct and I&apos;m
                        allowed to apply for this hospital.
                      </label>
                    </>
                  )}

                  {error && <p className={s.error}>{error}</p>}

                  <div className={s.row}>
                    {step > 0 ? (
                      <button
                        type="button"
                        className={s.ghost}
                        onClick={() => setStep(step - 1)}
                      >
                        Back
                      </button>
                    ) : (
                      <span />
                    )}
                    <button className={s.btn} disabled={busy}>
                      {step < 2
                        ? "Continue"
                        : busy
                          ? "Sending..."
                          : "Submit application"}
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