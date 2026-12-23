"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { bookLink, initials, phone, query } from "@/lib/desk";
import { day } from "@/lib/format";
import type { DeskPatient } from "@/lib/types";

function values(form: HTMLFormElement) {
  const v: Record<string, string> = {};
  new FormData(form).forEach((x, k) => {
    const t = String(x).trim();
    if (t) v[k] = k.includes("phone") ? phone(t) : t;
  });
  return v;
}

function DetailsForm({
  start,
  submit,
  label,
}: {
  start?: DeskPatient;
  submit: (v: Record<string, string>) => Promise<void>;
  label: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function go(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await submit(values(e.currentTarget));
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className={s.form} onSubmit={go}>
      <div className={s.grid2}>
        <label className={s.field}>
          First name
          <input
            className={s.input}
            name="first_name"
            defaultValue={start?.first_name}
            required
          />
        </label>
        <label className={s.field}>
          Last name
          <input
            className={s.input}
            name="last_name"
            defaultValue={start?.last_name}
            required
          />
        </label>
        <label className={s.field}>
          Date of birth
          <input
            className={s.input}
            type="date"
            name="date_of_birth"
            defaultValue={start?.date_of_birth?.slice(0, 10)}
            required
          />
        </label>
        <label className={s.field}>
          Sex
          <select
            className={s.input}
            name="sex"
            defaultValue={start?.sex ?? "female"}
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </label>
        <label className={s.field}>
          Phone (optional)
          <input
            className={s.input}
            name="phone"
            defaultValue={start?.phone ?? ""}
            placeholder="08012345678"
          />
        </label>
        {!start && (
          <label className={s.field}>
            NIN (optional)
            <input
              className={s.input}
              name="nin"
              inputMode="numeric"
              pattern="\d{11}"
              maxLength={11}
            />
          </label>
        )}
        <label className={s.field}>
          State (optional)
          <input className={s.input} name="state" />
        </label>
        <label className={s.field}>
          Address (optional)
          <input className={s.input} name="address" />
        </label>
        <label className={s.field}>
          Emergency contact (optional)
          <input className={s.input} name="emergency_contact_name" />
        </label>
        <label className={s.field}>
          Their phone (optional)
          <input
            className={s.input}
            name="emergency_contact_phone"
            placeholder="08012345678"
          />
        </label>
      </div>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={s.btn} disabled={busy}>
          {busy ? "Saving..." : label}
        </button>
      </div>
    </form>
  );
}

export default function Patients() {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<DeskPatient[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState("");
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (query().get("new")) setAdding(true);
  }, []);

  async function search(e?: FormEvent) {
    e?.preventDefault();
    const t = q.trim();
    if (!t) return;
    const key = /[a-z]/i.test(t)
      ? "network_id"
      : /^\d{11}$/.test(t) && !t.startsWith("0")
        ? "nin"
        : "phone";
    const value = key === "phone" ? phone(t) : t;
    setError("");
    setOk("");
    try {
      const d = await api<{ patients: DeskPatient[] }>(
        `/patients/search?${key}=${encodeURIComponent(value)}`,
      );
      setFound(d.patients ?? []);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function register(v: Record<string, string>) {
    const d = await api<{ network_id: string }>("/patients", {
      method: "POST",
      body: JSON.stringify(v),
    });
    setAdding(false);
    setOk(`Patient registered. Their network ID is ${d.network_id}.`);
    setQ(d.network_id);
    const r = await api<{ patients: DeskPatient[] }>(
      `/patients/search?network_id=${d.network_id}`,
    );
    setFound(r.patients ?? []);
  }

  async function update(p: DeskPatient, v: Record<string, string>) {
    await api(`/patients/${p.id}/update`, {
      method: "POST",
      body: JSON.stringify(v),
    });
    setEditing("");
    setOk("Details updated.");
    search();
  }

  async function claim(p: DeskPatient) {
    setError("");
    try {
      const d = await api<{ code: string }>(`/patients/${p.id}/claim-code`, {
        method: "POST",
        body: "{}",
      });
      setCodes({ ...codes, [p.id]: d.code });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Patients</h1>
          <p className={s.sub}>
            Find a patient, or register someone who can&apos;t sign up
            themselves.
          </p>
        </div>
        <button className={s.btn} onClick={() => setAdding(!adding)}>
          {adding ? "Close form" : "Register a patient"}
        </button>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      {adding && (
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>New patient</h2>
          </div>
          <DetailsForm submit={register} label="Register patient" />
        </div>
      )}

      <p />
      <form className={`${s.card} ${s.searchBar}`} onSubmit={search}>
        <input
          className={s.input}
          placeholder="Phone number, NIN or network ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className={s.btn}>Search</button>
      </form>
      <p />

      {found && found.length === 0 && (
        <div className={s.empty}>
          No patient found. Check the number, or register them.
        </div>
      )}

      <div className={s.list}>
        {(found ?? []).map((p) => {
          const name = `${p.first_name} ${p.last_name}`;
          return (
            <div key={p.id} className={s.item}>
              <div className={s.visit}>
                <span className={`${s.avatar} ${s.midAvatar}`}>
                  {initials(name)}
                </span>
                <div className={s.grow}>
                  <div className={s.row}>
                    <p className={s.title}>{name}</p>
                    <span
                      className={`${s.badge} ${p.has_login ? s.green : s.amber}`}
                    >
                      {p.has_login ? "Has an account" : "Desk record"}
                    </span>
                  </div>
                  <p className={s.muted}>
                    {p.network_id}, born {day(p.date_of_birth)}, {p.sex}
                    {p.phone ? `, ${p.phone}` : ""}
                  </p>
                </div>
              </div>
              <div className={s.btns}>
                <Link href={bookLink(p.network_id, name)} className={s.btnSm}>
                  Book a visit
                </Link>
                {!p.has_login && (
                  <>
                    <button className={s.ghost} onClick={() => claim(p)}>
                      Give online access code
                    </button>
                    <button
                      className={s.ghost}
                      onClick={() => setEditing(editing === p.id ? "" : p.id)}
                    >
                      Edit details
                    </button>
                  </>
                )}
              </div>
              {codes[p.id] && (
                <div className={s.codeBox}>
                  <small>Online access code</small>
                  <b>{codes[p.id]}</b>
                  <p className={s.muted}>
                    Give this to the patient. They use it to create their login,
                    and it expires soon.
                  </p>
                </div>
              )}
              {editing === p.id && (
                <DetailsForm
                  start={p}
                  submit={(v) => update(p, v)}
                  label="Save details"
                />
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}