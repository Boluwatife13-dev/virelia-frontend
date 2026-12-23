"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { post, shades, type Account } from "@/lib/admin";
import { day, words } from "@/lib/format";

export default function Accounts() {
  const [q, setQ] = useState("");
  const [list, setList] = useState<Account[] | null>(null);
  const [sure, setSure] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function find(e?: FormEvent) {
    e?.preventDefault();
    setError("");
    setOk("");
    try {
      const d = await api<{ users: Account[] }>(
        `/platform/support/users?q=${encodeURIComponent(q.trim())}`,
      );
      setList(d.users ?? []);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function reset(a: Account) {
    setError("");
    setSure("");
    try {
      await post(`/platform/staff/${a.id}/reset-2fa`);
      setOk(`2FA reset for ${a.email}. They set it up again at their next login.`);
      find();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Accounts</h1>
          <p className={s.sub}>
            Help someone who can&apos;t get in. Search by email, phone number or
            network ID.
          </p>
        </div>
      </div>

      <form className={`${s.card} ${s.searchBar}`} onSubmit={find}>
        <input
          className={s.input}
          placeholder="Email, phone (+234...) or network ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          minLength={3}
          required
        />
        <button className={s.btn}>Search</button>
      </form>
      <p />

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No account matches that search.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((a) => (
          <div key={a.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{a.email}</p>
              <span className={`${s.badge} ${s[shades[a.status]] ?? ""}`}>
                {words(a.status)}
              </span>
            </div>
            <p className={s.muted}>
              {words(a.role)}
              {a.hospital ? ` at ${a.hospital}` : ""}. Phone {a.phone}. Joined{" "}
              {day(a.created_at)}
            </p>
            <div className={s.btns}>
              <span className={`${s.badge} ${a.email_verified ? s.green : s.amber}`}>
                {a.email_verified ? "Email verified" : "Email not verified"}
              </span>
              {a.role !== "patient" && (
                <span className={`${s.badge} ${a.two_factor ? s.green : s.amber}`}>
                  {a.two_factor ? "2FA on" : "2FA not set up"}
                </span>
              )}
            </div>
            <div className={s.btns}>
              <Link href={`/admin/audit?actor=${a.id}`} className={s.ghost}>
                See their activity
              </Link>
              {a.role === "hospital_admin" &&
                a.two_factor &&
                (sure === a.id ? (
                  <button className={`${s.btn} ${s.redBtn}`} onClick={() => reset(a)}>
                    Yes, reset 2FA
                  </button>
                ) : (
                  <button className={s.ghost} onClick={() => setSure(a.id)}>
                    Reset 2FA
                  </button>
                ))}
            </div>
            {(a.role === "doctor" || a.role === "front_desk") && (
              <p className={s.muted}>
                Their hospital admin can reset 2FA for doctors and front desk
                staff.
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}