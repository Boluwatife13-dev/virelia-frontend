"use client";

import { useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day } from "@/lib/format";
import type { ChildLink } from "@/lib/types";

export default function Children() {
  const [child, setChild] = useState("");
  const [links, setLinks] = useState<ChildLink[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v: Record<string, string> = {};
    new FormData(form).forEach((x, k) => {
      if (String(x).trim()) v[k] = String(x).trim();
    });
    setBusy(true);
    setOk("");
    setError("");
    try {
      const d = await api<{ network_id: string }>("/guardians/children", {
        method: "POST",
        body: JSON.stringify(v),
      });
      form.reset();
      setOk(
        `Child registered and linked. Their network ID is ${d.network_id}.`,
      );
      setChild(d.network_id);
      look(d.network_id);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  async function look(id = child) {
    if (!id.trim()) return;
    setError("");
    try {
      const d = await api<{ guardians: ChildLink[] }>(
        `/guardians?child=${encodeURIComponent(id.trim())}`,
      );
      setLinks(d.guardians ?? []);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function act(id: string, what: string) {
    setError("");
    try {
      await api(`/guardians/${id}/${what}`, { method: "POST", body: "{}" });
      setOk(what === "verify" ? "Link verified." : "Link removed.");
      look();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Children</h1>
          <p className={s.sub}>
            Register children and check who can manage their records.
          </p>
        </div>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      <section className={s.two}>
        <form className={`${s.card} ${s.form}`} onSubmit={add}>
          <div className={s.cardHead}>
            <h2>Register a child</h2>
          </div>
          <label className={s.field}>
            Parent or guardian network ID
            <input className={s.input} name="guardian_network_id" required />
          </label>
          <div className={s.grid2}>
            <label className={s.field}>
              First name
              <input className={s.input} name="first_name" required />
            </label>
            <label className={s.field}>
              Last name
              <input className={s.input} name="last_name" required />
            </label>
            <label className={s.field}>
              Date of birth
              <input
                className={s.input}
                type="date"
                name="date_of_birth"
                required
              />
            </label>
            <label className={s.field}>
              Sex
              <select className={s.input} name="sex">
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </label>
            <label className={s.field}>
              Guardian is the
              <select className={s.input} name="relationship">
                <option value="mother">Mother</option>
                <option value="father">Father</option>
                <option value="guardian">Guardian</option>
                <option value="other">Other</option>
              </select>
            </label>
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
          </div>
          <div>
            <button className={s.btn} disabled={busy}>
              {busy ? "Registering..." : "Register child"}
            </button>
          </div>
        </form>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Check a child&apos;s guardians</h2>
          </div>
          <form
            className={s.searchBar}
            onSubmit={(e) => {
              e.preventDefault();
              look();
            }}
          >
            <input
              className={s.input}
              placeholder="Child's network ID"
              value={child}
              onChange={(e) => setChild(e.target.value)}
            />
            <button className={s.btn}>Check</button>
          </form>
          <p />
          {links && links.length === 0 && (
            <p className={s.muted}>No guardians linked to this child.</p>
          )}
          <div className={s.list}>
            {(links ?? []).map((l) => (
              <div key={l.id} className={s.noteBox}>
                <div className={s.row}>
                  <b>
                    {l.first_name} {l.last_name}
                  </b>
                  <span
                    className={`${s.badge} ${l.verified ? s.green : s.amber}`}
                  >
                    {l.verified ? "Verified" : "Not verified"}
                  </span>
                </div>
                <p>
                  {l.network_id}, {l.relationship}, until {day(l.expires_at)}
                </p>
                <div className={s.btns}>
                  {!l.verified && (
                    <button
                      className={s.btnSm}
                      onClick={() => act(l.id, "verify")}
                    >
                      Verify
                    </button>
                  )}
                  <button
                    className={s.ghost}
                    onClick={() => act(l.id, "revoke")}
                  >
                    Remove link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}