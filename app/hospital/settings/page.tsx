"use client";

import { useState, type FormEvent } from "react";
import PicCard from "@/components/dash/PicCard";
import { useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";

export default function Settings() {
  const me = useMe();
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setOk("");
    setError("");
    if (f.get("password") !== f.get("confirm")) {
      setError("Passwords do not match");
      return;
    }
    try {
      await api("/auth/password/change", {
        method: "POST",
        body: JSON.stringify({
          current_password: f.get("current_password"),
          password: f.get("password"),
        }),
      });
      form.reset();
      setOk("Password changed.");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Settings</h1>
          <p className={s.sub}>
            {me.first_name} {me.last_name}, {me.user.email}
          </p>
        </div>
        <span className={s.chip}>
          Role <b>Hospital admin</b>
        </span>
      </div>

      <PicCard />

      <form className={`${s.card} ${s.form} ${s.narrow}`} onSubmit={change}>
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
        {ok && <p className={s.ok}>{ok}</p>}
        {error && <p className={s.error}>{error}</p>}
        <div>
          <button className={s.btn}>Change password</button>
        </div>
      </form>
    </>
  );
}