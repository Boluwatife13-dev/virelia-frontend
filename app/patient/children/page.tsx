"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import type { ChildLink } from "@/lib/types";

export default function Children() {
  const [list, setList] = useState<ChildLink[] | null>(null);
  const [sure, setSure] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(() => {
    api<{ children: ChildLink[] }>("/me/children")
      .then((d) => setList(d.children ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      if (String(v).trim()) body[k] = String(v).trim();
    });
    setBusy(true);
    setError("");
    setOk("");
    try {
      await api("/me/children", { method: "POST", body: JSON.stringify(body) });
      form.reset();
      setOk("Child added. The front desk will verify the link.");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  async function remove(id: string) {
    setError("");
    try {
      await api(`/me/children/${id}/remove`, { method: "POST", body: "{}" });
      setSure("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Children</h1>
          <p className={s.sub}>
            Manage health records for children in your care.
          </p>
        </div>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      <section className={s.two}>
        <div className={s.list}>
          {!list && <p className={s.muted}>Loading...</p>}
          {list && list.length === 0 && (
            <div className={s.empty}>No children linked yet.</div>
          )}
          {(list ?? []).map((c) => (
            <div key={c.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>
                  {c.first_name} {c.last_name}
                </p>
                <span
                  className={`${s.badge} ${c.verified ? s.green : s.amber}`}
                >
                  {c.verified ? "Verified" : "Awaiting check"}
                </span>
              </div>
              <p className={s.muted}>
                Network ID {c.network_id}, you are the {c.relationship}
              </p>
              <div>
                {sure === c.id ? (
                  <button className={s.ghost} onClick={() => remove(c.id)}>
                    Yes, remove
                  </button>
                ) : (
                  <button className={s.ghost} onClick={() => setSure(c.id)}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form className={`${s.card} ${s.form}`} onSubmit={add}>
          <div className={s.cardHead}>
            <h2>Add a child</h2>
          </div>
          <div className={s.grid2}>
            <label className={s.field}>
              First name
              <input className={s.input} name="first_name" required />
            </label>
            <label className={s.field}>
              Last name
              <input className={s.input} name="last_name" required />
            </label>
          </div>
          <div className={s.grid2}>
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
              <select className={s.input} name="sex" required>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </label>
          </div>
          <div className={s.grid2}>
            <label className={s.field}>
              You are the
              <select className={s.input} name="relationship" required>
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
              {busy ? "Adding..." : "Add child"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}