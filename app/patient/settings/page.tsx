"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import Cropper from "@/components/dash/Cropper";
import { Avatar, useMe, usePic } from "@/components/dash/Shell";
import s from "@/components/dash/dash.module.css";
import { api, download } from "@/lib/api";
import type { Allergy } from "@/lib/types";

function useForm(run: (body: Record<string, string>) => Promise<string>) {
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      if (String(v).trim()) body[k] = String(v).trim();
    });
    setBusy(true);
    setOk("");
    setError("");
    try {
      setOk(await run(body));
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return { busy, ok, error, submit };
}

export default function Settings() {
  const me = useMe();
  const router = useRouter();
  const p = me.patient;
  const { pic, reload } = usePic();
  const [picBusy, setPicBusy] = useState(false);
  const [picError, setPicError] = useState("");
  const [crop, setCrop] = useState<File | null>(null);
  const [allergies, setAllergies] = useState<Allergy[] | null>(null);

  useEffect(() => {
    api<{ allergies: Allergy[] }>("/me/allergies")
      .then((d) => setAllergies(d.allergies ?? []))
      .catch(() => setAllergies([]));
  }, []);

  const profile = useForm(async (body) => {
    await api("/auth/me/profile", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return "Profile saved.";
  });

  const password = useForm(async (body) => {
    if (body.password !== body.confirm)
      throw new Error("Passwords do not match");
    await api("/auth/password/change", {
      method: "POST",
      body: JSON.stringify({
        current_password: body.current_password,
        password: body.password,
      }),
    });
    return "Password changed.";
  });

  const remove = useForm(async (body) => {
    await api("/me/delete-account", {
      method: "POST",
      body: JSON.stringify({ password: body.password }),
    });
    router.replace("/");
    return "Account deleted.";
  });

  const [exportError, setExportError] = useState("");

  function pickPic(file?: File) {
    if (!file) return;
    if (file.size > 20 << 20) {
      setPicError("Choose a picture under 20 MB.");
      return;
    }
    setPicError("");
    setCrop(file);
  }

  async function savePic(blob: Blob) {
    setCrop(null);
    setPicBusy(true);
    try {
      const body = new FormData();
      body.append("file", blob, "avatar.jpg");
      await api("/me/avatar", { method: "POST", body });
      reload();
    } catch (e) {
      setPicError((e as Error).message);
    }
    setPicBusy(false);
  }

  async function removePic() {
    setPicError("");
    try {
      await api("/me/avatar/delete", { method: "POST", body: "{}" });
      reload();
    } catch (e) {
      setPicError((e as Error).message);
    }
  }

  function exportAll() {
    setExportError("");
    download("/me/export", "virelia-record.json").catch((e: Error) =>
      setExportError(e.message),
    );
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
          Network ID <b>{p?.network_id}</b>
        </span>
      </div>

      {crop && (
        <Cropper file={crop} onDone={savePic} onCancel={() => setCrop(null)} />
      )}

      <section className={`${s.card} ${s.picRow}`}>
        <Avatar me={me} pic={pic} className={`${s.avatar} ${s.bigAvatar}`} />
        <div>
          <h2 className={s.big}>Profile picture</h2>
          <p className={s.muted}>
            Any photo up to 20 MB. You can move and zoom it before saving.
          </p>
          {picError && <p className={s.error}>{picError}</p>}
          <div className={s.btns}>
            <label className={s.btn}>
              {picBusy
                ? "Uploading..."
                : pic
                  ? "Change picture"
                  : "Upload picture"}
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={picBusy}
                onChange={(e) => {
                  pickPic(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {pic && (
              <button className={s.ghost} onClick={removePic}>
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

      <section className={s.two}>
        <form className={`${s.card} ${s.form}`} onSubmit={profile.submit}>
          <div className={s.cardHead}>
            <h2>Contact details</h2>
          </div>
          <div className={s.grid2}>
            <label className={s.field}>
              Phone
              <input
                className={s.input}
                name="phone"
                defaultValue={me.user.phone}
                placeholder="+2348012345678"
              />
            </label>
            <label className={s.field}>
              State
              <input
                className={s.input}
                name="state"
                defaultValue={p?.state ?? ""}
              />
            </label>
          </div>
          <label className={s.field}>
            Address
            <input
              className={s.input}
              name="address"
              defaultValue={p?.address ?? ""}
            />
          </label>
          <div className={s.grid2}>
            <label className={s.field}>
              Emergency contact
              <input
                className={s.input}
                name="emergency_contact_name"
                defaultValue={p?.emergency_contact_name ?? ""}
              />
            </label>
            <label className={s.field}>
              Their phone
              <input
                className={s.input}
                name="emergency_contact_phone"
                defaultValue={p?.emergency_contact_phone ?? ""}
                placeholder="+2348012345678"
              />
            </label>
          </div>
          {profile.ok && <p className={s.ok}>{profile.ok}</p>}
          {profile.error && <p className={s.error}>{profile.error}</p>}
          <div>
            <button className={s.btn} disabled={profile.busy}>
              Save details
            </button>
          </div>
        </form>

        <form className={`${s.card} ${s.form}`} onSubmit={password.submit}>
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
          {password.ok && <p className={s.ok}>{password.ok}</p>}
          {password.error && <p className={s.error}>{password.error}</p>}
          <div>
            <button className={s.btn} disabled={password.busy}>
              Change password
            </button>
          </div>
        </form>
      </section>

      <section className={s.two}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Allergies</h2>
          </div>
          {!allergies && <p className={s.muted}>Loading...</p>}
          {allergies && allergies.length === 0 && (
            <p className={s.muted}>No allergies recorded.</p>
          )}
          <ul className={s.drugs}>
            {(allergies ?? []).map((a) => (
              <li key={a.id}>
                <b>{a.substance}</b>
                <small>
                  {a.severity}
                  {a.reaction && `, ${a.reaction}`}
                </small>
              </li>
            ))}
          </ul>
          <p className={s.muted}>Your doctor adds allergies at a visit.</p>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>Download my records</h2>
          </div>
          <p className={s.muted}>
            Get a copy of everything Virelia holds about you.
          </p>
          <p />
          {exportError && <p className={s.error}>{exportError}</p>}
          <button className={s.btn} onClick={exportAll}>
            Download
          </button>
        </div>
      </section>

      <form
        className={`${s.card} ${s.form} ${s.danger}`}
        onSubmit={remove.submit}
      >
        <div className={s.cardHead}>
          <h2>Delete account</h2>
        </div>
        <p className={s.muted}>
          You will be logged out and can no longer sign in. Medical records are
          kept as the law requires.
        </p>
        <label className={s.field}>
          Enter your password to confirm
          <input className={s.input} type="password" name="password" required />
        </label>
        {remove.error && <p className={s.error}>{remove.error}</p>}
        <div>
          <button className={`${s.btn} ${s.redBtn}`} disabled={remove.busy}>
            Delete my account
          </button>
        </div>
      </form>
    </>
  );
}