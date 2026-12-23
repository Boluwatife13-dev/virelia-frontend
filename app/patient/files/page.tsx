"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "@/components/dash/dash.module.css";
import { api, download } from "@/lib/api";
import { day, words } from "@/lib/format";
import type { PatientFile } from "@/lib/types";

const kinds = ["lab_result", "letter", "scan", "prescription", "other"];

function size(n: number) {
  return n > 1 << 20
    ? `${(n / (1 << 20)).toFixed(1)} MB`
    : `${Math.ceil(n / 1024)} KB`;
}

export default function Files() {
  const [list, setList] = useState<PatientFile[] | null>(null);
  const [sure, setSure] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(() => {
    api<{ files: PatientFile[] }>("/me/files")
      .then((d) => setList(d.files ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    setOk("");
    try {
      await api("/me/files", { method: "POST", body: new FormData(form) });
      form.reset();
      setOk("File uploaded.");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  async function remove(id: string) {
    setError("");
    try {
      await api(`/me/files/${id}/delete`, { method: "POST", body: "{}" });
      setSure("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function save(f: PatientFile) {
    download(`/me/files/${f.id}`, f.title).catch((err: Error) =>
      setError(err.message),
    );
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Files</h1>
          <p className={s.sub}>
            Scans, letters and results from you and your hospitals.
          </p>
        </div>
      </div>

      <form className={`${s.card} ${s.form}`} onSubmit={upload}>
        <div className={s.cardHead}>
          <h2>Upload a file</h2>
        </div>
        <div className={s.grid2}>
          <label className={s.field}>
            Title
            <input className={s.input} name="title" required maxLength={200} />
          </label>
          <label className={s.field}>
            Type
            <select className={s.input} name="doc_type" required>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {words(k)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className={s.field}>
          File (PDF or image, up to 5 MB)
          <input
            className={s.input}
            type="file"
            name="file"
            accept=".pdf,image/*"
            required
          />
        </label>
        <div>
          <button className={s.btn} disabled={busy}>
            {busy ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>

      <p />
      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading files...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No files yet.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((f) => (
          <div key={f.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{f.title}</p>
              <span className={s.badge}>{words(f.doc_type)}</span>
            </div>
            <p className={s.muted}>
              {f.hospital || "Uploaded by you"}, {day(f.created_at)},{" "}
              {size(f.size_bytes)}
            </p>
            <div className={s.btns}>
              <button className={s.ghost} onClick={() => save(f)}>
                Download
              </button>
              {f.source === "patient" &&
                (sure === f.id ? (
                  <button className={s.ghost} onClick={() => remove(f.id)}>
                    Yes, delete it
                  </button>
                ) : (
                  <button className={s.ghost} onClick={() => setSure(f.id)}>
                    Delete
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}