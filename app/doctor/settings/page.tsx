"use client";

import { useEffect, useState, type FormEvent } from "react";
import PicCard from "@/components/dash/PicCard";
import { useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import type { DoctorCard } from "@/lib/types";

export default function Settings() {
  const me = useMe();
  const [card, setCard] = useState<DoctorCard | null>(null);
  const [msg, setMsg] = useState({ ok: "", error: "", which: "" });

  useEffect(() => {
    api<{ doctors: DoctorCard[] }>("/doctors")
      .then((d) => setCard(d.doctors.find((x) => x.id === me.user.id) ?? null))
      .catch(() => null);
  }, [me.user.id]);

  async function send(
    e: FormEvent<HTMLFormElement>,
    which: string,
    job: (v: Record<string, string>) => Promise<string>,
  ) {
    e.preventDefault();
    const form = e.currentTarget;
    const v: Record<string, string> = {};
    new FormData(form).forEach((x, k) => (v[k] = String(x).trim()));
    setMsg({ ok: "", error: "", which });
    try {
      const ok = await job(v);
      setMsg({ ok, error: "", which });
      if (which === "password") form.reset();
    } catch (err) {
      setMsg({ ok: "", error: (err as Error).message, which });
    }
  }

  const note = (which: string) =>
    msg.which === which && (
      <>
        {msg.ok && <p className={s.ok}>{msg.ok}</p>}
        {msg.error && <p className={s.error}>{msg.error}</p>}
      </>
    );

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Settings</h1>
          <p className={s.sub}>
            Dr. {me.first_name} {me.last_name}, {me.user.email}
          </p>
        </div>
        {card && (
          <span className={s.chip}>
            {card.specialty ?? "Doctor"} <b>{card.facility_name}</b>
          </span>
        )}
      </div>

      <PicCard />

      <section className={s.two}>
        <form
          key={card?.id ?? "new"}
          className={`${s.card} ${s.form}`}
          onSubmit={(e) =>
            send(e, "profile", async (v) => {
              await api("/doctor/profile", {
                method: "POST",
                body: JSON.stringify({
                  fee_naira: Number(v.fee_naira || 0),
                  slot_minutes: Number(v.slot_minutes),
                  bio: v.bio,
                  accepting: v.accepting === "yes",
                }),
              });
              return "Profile saved.";
            })
          }
        >
          <div className={s.cardHead}>
            <h2>Public profile</h2>
          </div>
          <p className={s.muted}>What patients see when they book you.</p>
          <div className={s.grid2}>
            <label className={s.field}>
              Consultation fee (₦)
              <input
                className={s.input}
                name="fee_naira"
                type="number"
                min={0}
                defaultValue={card?.fee_naira ?? 0}
              />
            </label>
            <label className={s.field}>
              Visit length
              <select
                className={s.input}
                name="slot_minutes"
                defaultValue={String(card?.slot_minutes ?? 30)}
              >
                {[15, 20, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className={s.field}>
            About you
            <textarea
              className={s.input}
              name="bio"
              rows={4}
              maxLength={500}
              defaultValue={card?.bio ?? ""}
              placeholder="Your experience and what you treat"
            />
          </label>
          <label className={s.field}>
            Taking new patients
            <select className={s.input} name="accepting" defaultValue="yes">
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          {note("profile")}
          <div>
            <button className={s.btn}>Save profile</button>
          </div>
        </form>

        <form
          className={`${s.card} ${s.form}`}
          onSubmit={(e) =>
            send(e, "password", async (v) => {
              if (v.password !== v.confirm)
                throw new Error("Passwords do not match");
              await api("/auth/password/change", {
                method: "POST",
                body: JSON.stringify({
                  current_password: v.current_password,
                  password: v.password,
                }),
              });
              return "Password changed.";
            })
          }
        >
          <div className={s.cardHead}>
            <h2>Change password</h2>
          </div>
          <label className={s.field}>
            Current password
            <input
              className={s.input}
              type="password"
              name="current_password"
              required
            />
          </label>
          <label className={s.field}>
            New password
            <input
              className={s.input}
              type="password"
              name="password"
              minLength={8}
              required
            />
          </label>
          <label className={s.field}>
            Confirm new password
            <input
              className={s.input}
              type="password"
              name="confirm"
              minLength={8}
              required
            />
          </label>
          {note("password")}
          <div>
            <button className={s.btn}>Change password</button>
          </div>
        </form>
      </section>
    </>
  );
}