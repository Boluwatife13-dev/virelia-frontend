"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AllergyForm,
  LabForm,
  PrescribeForm,
  VaccineForm,
} from "@/components/dash/ClinicForms";
import s from "@/components/dash/dash.module.css";
import { api, download } from "@/lib/api";
import { day, words } from "@/lib/format";
import {
  tones,
  type Allergy,
  type HealthRecord,
  type Lab,
  type PatientFile,
  type Prescription,
  type Vaccine,
} from "@/lib/types";

type Data = {
  records: HealthRecord[];
  allergies: Allergy[];
  prescriptions: Prescription[];
  labs: Lab[];
  files: PatientFile[];
  immunisations: Vaccine[];
};

const tabs = [
  ["records", "Records"],
  ["allergies", "Allergies"],
  ["prescriptions", "Prescriptions"],
  ["labs", "Labs"],
  ["files", "Files"],
  ["immunisations", "Vaccinations"],
] as const;

type Tab = (typeof tabs)[number][0];

function get<K extends keyof Data>(nid: string, key: K) {
  return api<Partial<Data>>(`/doctor/patients/${nid}/${key}`)
    .then((d) => (d[key] ?? []) as Data[K])
    .catch(() => [] as unknown as Data[K]);
}

export default function ChartView() {
  const { nid } = useParams<{ nid: string }>();
  const name = useSearchParams().get("name") || "Patient";
  const [tab, setTab] = useState<Tab>("records");
  const [data, setData] = useState<Data | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    Promise.all(tabs.map(([k]) => get(nid, k))).then((all) =>
      setData(Object.fromEntries(tabs.map(([k], n) => [k, all[n]])) as Data),
    );
  }, [nid]);

  useEffect(load, [load]);

  function done() {
    setAdding(false);
    load();
  }

  async function post(path: string, body: object) {
    setError("");
    try {
      await api(path, { method: "POST", body: JSON.stringify(body) });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    try {
      await api(`/doctor/patients/${nid}/files`, {
        method: "POST",
        body: new FormData(form),
      });
      form.reset();
      done();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  const canAdd = !["records"].includes(tab);
  const count = (k: Tab) => data?.[k].length ?? 0;

  return (
    <>
      <section className={s.patientBar}>
        <span className={`${s.avatar} ${s.bigAvatar}`}>{initials}</span>
        <div className={s.grow}>
          <h1 className={s.h1}>{name}</h1>
          <p className={s.sub}>Network ID {nid}</p>
        </div>
        {(data?.allergies.length ?? 0) > 0 && (
          <div className={s.allergyChip}>
            Allergic to {data?.allergies.map((a) => a.substance).join(", ")}
          </div>
        )}
      </section>

      <div className={s.tabs}>
        {tabs.map(([k, label]) => (
          <button
            key={k}
            className={`${s.tab} ${tab === k ? s.tabOn : ""}`}
            onClick={() => {
              setTab(k);
              setAdding(false);
            }}
          >
            {label} {data && <span className={s.count}>{count(k)}</span>}
          </button>
        ))}
      </div>

      {error && <p className={s.error}>{error}</p>}

      {canAdd && (
        <div className={s.card}>
          <div className={s.cardHead}>
            <h2>
              {
                {
                  allergies: "Add an allergy",
                  prescriptions: "New prescription",
                  labs: "Order a lab test",
                  files: "Upload a file",
                  immunisations: "Record a vaccination",
                  records: "",
                }[tab]
              }
            </h2>
            <button className={s.ghost} onClick={() => setAdding(!adding)}>
              {adding ? "Close" : "Open form"}
            </button>
          </div>
          {adding && tab === "allergies" && (
            <AllergyForm nid={nid} onDone={done} />
          )}
          {adding && tab === "prescriptions" && (
            <PrescribeForm nid={nid} onDone={done} />
          )}
          {adding && tab === "labs" && <LabForm nid={nid} onDone={done} />}
          {adding && tab === "immunisations" && (
            <VaccineForm nid={nid} onDone={done} />
          )}
          {adding && tab === "files" && (
            <form className={s.form} onSubmit={upload}>
              <div className={s.grid2}>
                <label className={s.field}>
                  Title
                  <input className={s.input} name="title" required />
                </label>
                <label className={s.field}>
                  Type
                  <select className={s.input} name="doc_type">
                    {[
                      "lab_result",
                      "letter",
                      "scan",
                      "prescription",
                      "other",
                    ].map((k) => (
                      <option key={k} value={k}>
                        {words(k)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <input
                className={s.input}
                type="file"
                name="file"
                accept=".pdf,image/*"
                required
              />
              <div>
                <button className={s.btn}>Upload</button>
              </div>
            </form>
          )}
        </div>
      )}

      <p />
      {!data && <p className={s.muted}>Loading chart...</p>}
      {data && count(tab) === 0 && (
        <div className={s.empty}>Nothing here yet.</div>
      )}

      <div className={s.list}>
        {tab === "records" &&
          data?.records.map((r) => (
            <div key={r.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>{words(r.kind)}</p>
                {r.version > 1 && (
                  <span className={`${s.badge} ${s.amber}`}>Corrected</span>
                )}
              </div>
              <p className={s.muted}>
                {day(r.created_at)}, {r.facility_name}, by {r.author_name}
              </p>
              <dl className={s.kv}>
                {Object.entries(r.data ?? {}).map(([k, v]) => (
                  <div key={k}>
                    <dt>{words(k)}</dt>
                    <dd>{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}

        {tab === "allergies" &&
          data?.allergies.map((a) => (
            <div key={a.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>{a.substance}</p>
                <span
                  className={`${s.badge} ${a.severity === "severe" ? s.red : s.amber}`}
                >
                  {a.severity}
                </span>
              </div>
              {a.reaction && <p className={s.muted}>Reaction: {a.reaction}</p>}
            </div>
          ))}

        {tab === "prescriptions" &&
          data?.prescriptions.map((p) => (
            <div key={p.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>
                  {p.hospital}, {day(p.created_at)}
                </p>
                <span className={`${s.badge} ${s[tones[p.status]] ?? ""}`}>
                  {words(p.status)}
                </span>
              </div>
              <p className={s.muted}>
                By {p.doctor_name}, ends {day(p.ends_on)}
              </p>
              <ul className={s.drugs}>
                {p.items.map((d) => (
                  <li key={d.drug_name}>
                    <b>
                      {d.drug_name} {d.dose}
                    </b>
                    <small>
                      {d.frequency} for {d.duration_days} days
                    </small>
                  </li>
                ))}
              </ul>
              {p.status === "active" && (
                <div>
                  <button
                    className={s.ghost}
                    onClick={() =>
                      post(`/doctor/prescriptions/${p.id}/cancel`, {
                        reason: "Cancelled by doctor",
                      })
                    }
                  >
                    Cancel prescription
                  </button>
                </div>
              )}
            </div>
          ))}

        {tab === "labs" &&
          data?.labs.map((l) => (
            <div key={l.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>{l.test_name}</p>
                <div className={s.btns}>
                  {l.urgency === "urgent" && (
                    <span className={`${s.badge} ${s.red}`}>Urgent</span>
                  )}
                  <span className={`${s.badge} ${s[tones[l.status]] ?? ""}`}>
                    {words(l.status)}
                  </span>
                </div>
              </div>
              <p className={s.muted}>
                {l.hospital}, ordered {day(l.created_at)}
              </p>
              {l.summary && <p className={s.big}>{l.summary}</p>}
              {l.values && (
                <dl className={s.kv}>
                  {Object.entries(l.values).map(([k, v]) => (
                    <div key={k}>
                      <dt>{words(k)}</dt>
                      <dd>{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {l.status === "ordered" && (
                <div>
                  <button
                    className={s.ghost}
                    onClick={() => post(`/doctor/labs/${l.id}/cancel`, {})}
                  >
                    Cancel order
                  </button>
                </div>
              )}
            </div>
          ))}

        {tab === "files" &&
          data?.files.map((f) => (
            <div key={f.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>{f.title}</p>
                <span className={s.badge}>{words(f.doc_type)}</span>
              </div>
              <p className={s.muted}>
                {f.hospital || "Uploaded by patient"}, {day(f.created_at)}
              </p>
              <div>
                <button
                  className={s.ghost}
                  onClick={() =>
                    download(`/doctor/files/${f.id}`, f.title).catch(
                      (e: Error) => setError(e.message),
                    )
                  }
                >
                  Download
                </button>
              </div>
            </div>
          ))}

        {tab === "immunisations" &&
          data?.immunisations.map((v) => (
            <div key={v.id} className={s.item}>
              <div className={s.row}>
                <p className={s.title}>
                  {v.vaccine}, dose {v.dose_number}
                </p>
                <span className={`${s.badge} ${s.green}`}>
                  {day(v.given_on)}
                </span>
              </div>
              <p className={s.muted}>
                {v.hospital}
                {v.batch_no ? `, batch ${v.batch_no}` : ""}
                {v.next_due ? `, next dose ${day(v.next_due)}` : ""}
              </p>
            </div>
          ))}
      </div>
    </>
  );
}