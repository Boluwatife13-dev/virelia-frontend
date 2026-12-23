"use client";

import { useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { kinds, post } from "@/lib/admin";
import { phone } from "@/lib/desk";
import { day, words } from "@/lib/format";
import type { Profile } from "@/lib/hospital";

export default function HospitalProfile() {
  const [p, setP] = useState<Profile | null>(null);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    api<{ hospital: Profile }>("/hospital/profile")
      .then((d) => setP(d.hospital))
      .catch((e: Error) => setError(e.message));
  }

  useEffect(load, []);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k)).trim();
    setBusy(true);
    setOk("");
    setError("");
    try {
      await post("/hospital/profile", {
        licence_number: v("licence_number"),
        licence_expires_at: v("licence_expires_at"),
        address: v("address"),
        email: v("email"),
        phone: phone(v("phone")),
        director_name: v("director_name"),
        director_phone: phone(v("director_phone")),
      });
      setOk("Hospital details saved.");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  if (!p) {
    return error ? <p className={s.error}>{error}</p> : <p className={s.muted}>Loading...</p>;
  }

  const fixed = [
    ["Name", p.name],
    ["Type", kinds[p.type] ?? words(p.type)],
    ["State", p.state],
    ["Facility code", p.facility_code ?? "–"],
    ["Status", words(p.status)],
    ["Licence valid until", day(p.licence_expires_at)],
  ];

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Hospital profile</h1>
          <p className={s.sub}>
            Patients see these details on your hospital&apos;s page.
          </p>
        </div>
      </div>

      <div className={s.card}>
        <dl className={s.kv}>
          {fixed.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className={s.muted}>
          To change the name, type or state, contact Virelia support.
        </p>
      </div>
      <p />

      <form className={`${s.card} ${s.form}`} onSubmit={save}>
        <div className={s.cardHead}>
          <h2>Edit details</h2>
        </div>
        <div className={s.grid2}>
          <label className={s.field}>
            Licence number
            <input
              className={s.input}
              name="licence_number"
              defaultValue={p.licence_number}
              required
            />
          </label>
          <label className={s.field}>
            Licence expires
            <input
              className={s.input}
              type="date"
              name="licence_expires_at"
              defaultValue={p.licence_expires_at.slice(0, 10)}
              required
            />
          </label>
          <label className={s.field}>
            Hospital email
            <input
              className={s.input}
              type="email"
              name="email"
              defaultValue={p.email}
              required
            />
          </label>
          <label className={s.field}>
            Hospital phone
            <input
              className={s.input}
              name="phone"
              defaultValue={p.phone}
              required
            />
          </label>
          <label className={s.field}>
            Medical director
            <input
              className={s.input}
              name="director_name"
              defaultValue={p.director_name ?? ""}
              required
            />
          </label>
          <label className={s.field}>
            Director phone
            <input
              className={s.input}
              name="director_phone"
              defaultValue={p.director_phone ?? ""}
              required
            />
          </label>
        </div>
        <label className={s.field}>
          Address
          <input
            className={s.input}
            name="address"
            defaultValue={p.address}
            required
          />
        </label>
        {ok && <p className={s.ok}>{ok}</p>}
        {error && <p className={s.error}>{error}</p>}
        <div>
          <button className={s.btn} disabled={busy}>
            {busy ? "Saving..." : "Save details"}
          </button>
        </div>
      </form>
    </>
  );
}