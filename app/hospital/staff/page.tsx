"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { post } from "@/lib/admin";
import { initials, query } from "@/lib/desk";
import { words } from "@/lib/format";
import { roles, type Member } from "@/lib/hospital";

function InviteForm({ done }: { done: (m: string) => void }) {
  const [role, setRole] = useState("doctor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v: Record<string, string> = {};
    new FormData(form).forEach((x, k) => {
      if (String(x).trim()) v[k] = String(x).trim();
    });
    setBusy(true);
    setError("");
    try {
      await post("/staff/invites", v);
      form.reset();
      done(`Invite sent to ${v.email}. They set their password from the email.`);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className={`${s.card} ${s.form}`} onSubmit={send}>
      <div className={s.cardHead}>
        <h2>Invite a staff member</h2>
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
        <label className={s.field}>
          Email
          <input className={s.input} type="email" name="email" required />
        </label>
        <label className={s.field}>
          Role
          <select
            className={s.input}
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {Object.entries(roles).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        {role === "doctor" && (
          <>
            <label className={s.field}>
              MDCN licence number
              <input className={s.input} name="licence_number" required />
            </label>
            <label className={s.field}>
              Specialty
              <input
                className={s.input}
                name="specialty"
                placeholder="General practice"
              />
            </label>
          </>
        )}
      </div>
      {error && <p className={s.error}>{error}</p>}
      <div>
        <button className={s.btn} disabled={busy}>
          {busy ? "Sending..." : "Send invite"}
        </button>
      </div>
    </form>
  );
}

export default function Staff() {
  const me = useMe();
  const [list, setList] = useState<Member[] | null>(null);
  const [view, setView] = useState("all");
  const [adding, setAdding] = useState(false);
  const [sure, setSure] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ staff: Member[] }>("/staff")
      .then((d) => setList(d.staff ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
    if (query().get("invite")) setAdding(true);
  }, [load]);

  async function act(m: Member, what: string) {
    setError("");
    setOk("");
    setSure("");
    try {
      await post(`/staff/${m.user_id}/${what}`);
      setOk(
        what === "remove"
          ? `${m.first_name} ${m.last_name} no longer has access.`
          : `2FA reset for ${m.first_name}. They set it up again at their next login.`,
      );
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = (list ?? []).filter((m) => view === "all" || m.role === view);
  const tabs = [["all", "Everyone"], ...Object.entries(roles)];

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Staff</h1>
          <p className={s.sub}>Everyone who can sign in to your hospital.</p>
        </div>
        <button className={s.btn} onClick={() => setAdding(!adding)}>
          {adding ? "Close form" : "Invite staff"}
        </button>
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}

      {adding && (
        <>
          <InviteForm
            done={(m) => {
              setOk(m);
              setAdding(false);
              load();
            }}
          />
          <p />
        </>
      )}

      <div className={s.tabs}>
        {tabs.map(([k, l]) => (
          <button
            key={k}
            className={`${s.tab} ${view === k ? s.tabOn : ""}`}
            onClick={() => setView(k)}
          >
            {l}{" "}
            {list && (
              <span className={s.count}>
                {k === "all" ? list.length : list.filter((m) => m.role === k).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && shown.length === 0 && (
        <div className={s.empty}>No one here yet. Invite someone to start.</div>
      )}

      <div className={s.list}>
        {shown.map((m) => {
          const name = `${m.first_name} ${m.last_name}`;
          const self = m.email === me.user.email;
          return (
            <div key={m.user_id} className={s.item}>
              <div className={s.visit}>
                <span className={`${s.avatar} ${s.midAvatar}`}>
                  {initials(name)}
                </span>
                <div className={s.grow}>
                  <div className={s.row}>
                    <p className={s.title}>
                      {m.role === "doctor" ? `Dr. ${name}` : name}
                      {self ? " (you)" : ""}
                    </p>
                    <span
                      className={`${s.badge} ${m.status === "active" ? s.green : s.amber}`}
                    >
                      {words(m.status)}
                    </span>
                  </div>
                  <p className={s.muted}>
                    {roles[m.role] ?? words(m.role)}, {m.email}
                    {m.specialty ? `, ${m.specialty}` : ""}
                    {m.licence_number ? `. Licence ${m.licence_number}` : ""}
                  </p>
                </div>
              </div>
              {!self && m.status === "active" && (
                <div className={s.btns}>
                  <button className={s.ghost} onClick={() => act(m, "reset-2fa")}>
                    Reset 2FA
                  </button>
                  {sure === m.user_id ? (
                    <button
                      className={`${s.btn} ${s.redBtn}`}
                      onClick={() => act(m, "remove")}
                    >
                      Yes, remove {m.first_name}
                    </button>
                  ) : (
                    <button className={s.ghost} onClick={() => setSure(m.user_id)}>
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}