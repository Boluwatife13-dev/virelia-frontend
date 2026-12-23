"use client";

import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api, download } from "@/lib/api";
import { kinds, post, shades, type Doc, type Facility } from "@/lib/admin";
import { day, words } from "@/lib/format";

const views = [
  ["pending", "New"],
  ["checked", "Checked"],
  ["rejected", "Rejected"],
];

const names: Record<string, string> = {
  cac_certificate: "CAC certificate",
  state_licence: "State licence",
};

function Details({ f, done }: { f: Facility; done: (m: string) => void }) {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [why, setWhy] = useState("");
  const [saying, setSaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ documents: Doc[] }>(`/platform/facilities/${f.id}/documents`)
      .then((d) => setDocs(d.documents ?? []))
      .catch(() => setDocs([]));
  }, [f.id]);

  async function act(what: string, body = {}) {
    setBusy(true);
    setError("");
    try {
      await post(`/platform/facilities/${f.id}/${what}`, body);
      done(
        what === "approve"
          ? `${f.name} approved. The admin has been emailed an invite.`
          : `${f.name} rejected.`,
      );
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  async function open(d: Doc) {
    setError("");
    try {
      await download(`/platform/facilities/${f.id}/documents/${d.id}`, d.file_name);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const rows = [
    ["Licence number", f.licence_number],
    ["Licence expires", day(f.licence_expires_at)],
    ["Facility code", f.facility_code ?? "–"],
    ["Address", f.address],
    ["Hospital email", f.email],
    ["Hospital phone", f.phone],
    ["Medical director", f.director_name ?? "–"],
    ["Director phone", f.director_phone ?? "–"],
    ["Admin", `${f.admin_first_name} ${f.admin_last_name}`],
    ["Admin email", f.admin_email],
  ];

  const open_ = f.status === "pending" || f.status === "checked";

  return (
    <div className={s.drugBox}>
      <dl className={s.kv}>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {f.check_note && <p className={s.muted}>Check note: {f.check_note}</p>}
      {f.rejection_reason && (
        <p className={s.muted}>Reason given: {f.rejection_reason}</p>
      )}
      <p className={s.field}>Documents</p>
      {docs && docs.length === 0 && (
        <p className={s.muted}>No documents uploaded yet.</p>
      )}
      <div className={s.btns}>
        {(docs ?? []).map((d) => (
          <button key={d.id} className={s.ghost} onClick={() => open(d)}>
            {names[d.kind] ?? words(d.kind)}, {Math.ceil(d.size_bytes / 1024)} KB
          </button>
        ))}
      </div>
      {error && <p className={s.error}>{error}</p>}
      {open_ && !saying && (
        <div className={s.btns}>
          <button
            className={s.btnSm}
            disabled={busy}
            onClick={() => act("approve")}
          >
            Approve and invite admin
          </button>
          <button className={s.ghost} onClick={() => setSaying(true)}>
            Reject
          </button>
        </div>
      )}
      {open_ && saying && (
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            act("reject", { reason: why.trim() });
          }}
        >
          <label className={s.field}>
            Reason, sent to the hospital
            <textarea
              className={s.input}
              rows={2}
              maxLength={500}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              placeholder="The licence number does not match the state register"
              required
            />
          </label>
          <div className={s.btns}>
            <button className={`${s.btn} ${s.redBtn}`} disabled={busy}>
              Reject application
            </button>
            <button
              type="button"
              className={s.ghost}
              onClick={() => setSaying(false)}
            >
              Keep it
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function Applications() {
  const [view, setView] = useState("pending");
  const [list, setList] = useState<Facility[] | null>(null);
  const [open, setOpen] = useState("");
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setList(null);
    setError("");
    api<{ facilities: Facility[] }>(`/platform/facilities?status=${view}`)
      .then((d) => setList(d.facilities ?? []))
      .catch((e: Error) => setError(e.message));
  }, [view]);

  useEffect(load, [load]);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Applications</h1>
          <p className={s.sub}>
            Hospitals asking to join Virelia. Check their licence and documents
            before approving.
          </p>
        </div>
      </div>

      <div className={s.tabs}>
        {views.map(([k, l]) => (
          <button
            key={k}
            className={`${s.tab} ${view === k ? s.tabOn : ""}`}
            onClick={() => {
              setView(k);
              setOpen("");
              setOk("");
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No applications here.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((f) => (
          <div key={f.id} className={s.item}>
            <div className={s.row}>
              <p className={s.title}>{f.name}</p>
              <span className={`${s.badge} ${s[shades[f.status]] ?? ""}`}>
                {words(f.status)}
              </span>
            </div>
            <p className={s.muted}>
              {kinds[f.type] ?? f.type} in {f.state}. Applied{" "}
              {day(f.created_at)}
            </p>
            {open === f.id ? (
              <Details
                f={f}
                done={(m) => {
                  setOpen("");
                  setOk(m);
                  load();
                }}
              />
            ) : (
              <div>
                <button className={s.btnSm} onClick={() => setOpen(f.id)}>
                  View details
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}