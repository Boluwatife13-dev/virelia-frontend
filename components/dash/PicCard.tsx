"use client";

import { useState } from "react";
import Cropper from "./Cropper";
import { Avatar, useMe, usePic } from "./Shell";
import { api } from "@/lib/api";
import s from "./dash.module.css";

export default function PicCard() {
  const me = useMe();
  const { pic, reload } = usePic();
  const [crop, setCrop] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function pick(file?: File) {
    if (!file) return;
    if (file.size > 20 << 20) {
      setError("Choose a picture under 20 MB.");
      return;
    }
    setError("");
    setCrop(file);
  }

  async function save(blob: Blob) {
    setCrop(null);
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", blob, "avatar.jpg");
      await api("/me/avatar", { method: "POST", body });
      reload();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  async function remove() {
    setError("");
    try {
      await api("/me/avatar/delete", { method: "POST", body: "{}" });
      reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <section className={`${s.card} ${s.picRow}`}>
      {crop && (
        <Cropper file={crop} onDone={save} onCancel={() => setCrop(null)} />
      )}
      <Avatar me={me} pic={pic} className={`${s.avatar} ${s.bigAvatar}`} />
      <div>
        <h2 className={s.big}>Profile picture</h2>
        <p className={s.muted}>
          Any photo up to 20 MB. You can move and zoom it before saving.
        </p>
        {error && <p className={s.error}>{error}</p>}
        <div className={s.btns}>
          <label className={s.btn}>
            {busy ? "Uploading..." : pic ? "Change picture" : "Upload picture"}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={busy}
              onChange={(e) => {
                pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {pic && (
            <button className={s.ghost} onClick={remove}>
              Remove
            </button>
          )}
        </div>
      </div>
    </section>
  );
}