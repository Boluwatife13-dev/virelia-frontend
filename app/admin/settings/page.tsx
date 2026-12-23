"use client";

import { useState, type FormEvent } from "react";
import PicCard from "@/components/dash/PicCard";
import { useMe } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { backupKey } from "@/lib/passkey";

export default function Settings() {
  const me = useMe();
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");
  const [keyOk, setKeyOk] = useState("");
  const [keyError, setKeyError] = useState("");
  const [busy, setBusy] = useState(false);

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

  async function addKey() {
    setBusy(true);
    setKeyOk("");
    setKeyError("");
    try {
      await backupKey();
      setKeyOk("Backup key added. You can now sign in with either key.");
    } catch (e) {
      setKeyError((e as Error).message);
    }
    setBusy(false);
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
          Role <b>Platform admin</b>
        </span>
      </div>

      <PicCard />

      <section className={s.two}>
        <form className={`${s.card} ${s.form}`} onSubmit={change}>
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

        <div className={`${s.card} ${s.form}`}>
          <div className={s.cardHead}>
            <h2>Security keys</h2>
          </div>
          <p className={s.muted}>
            You sign in with a security key, such as Windows Hello, a phone
            passkey or a YubiKey. Add a second one so you can still get in if
            you lose the first.
          </p>
          {keyOk && <p className={s.ok}>{keyOk}</p>}
          {keyError && <p className={s.error}>{keyError}</p>}
          <div>
            <button className={s.btn} disabled={busy} onClick={addKey}>
              {busy ? "Waiting for your key..." : "Add a backup key"}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}