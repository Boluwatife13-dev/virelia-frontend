"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import ChatBox from "@/components/dash/ChatBox";
import {
  LabForm,
  NoteForm,
  PrescribeForm,
} from "@/components/dash/ClinicForms";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { chart, day as loadDay, forget } from "@/lib/doctor";
import { day, hour, words } from "@/lib/format";
import {
  tones,
  type Allergy,
  type Appointment,
  type HealthRecord,
} from "@/lib/types";

const tabs = [
  ["note", "Visit notes"],
  ["rx", "Prescribe"],
  ["lab", "Order lab"],
  ["chat", "Messages"],
];

export default function VisitView() {
  const { id } = useParams<{ id: string }>();
  const date = useSearchParams().get("date") ?? "";
  const [a, setA] = useState<Appointment | null>(null);
  const [notes, setNotes] = useState<HealthRecord[]>([]);
  const [allergies, setAllergies] = useState<Allergy[] | null>(null);
  const [tab, setTab] = useState("note");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    loadDay(date)
      .then((l) => {
        const found = l.find((x) => x.id === id);
        if (found) setA(found);
        else setError("We could not find this visit.");
      })
      .catch((e: Error) => setError(e.message));
  }, [id, date]);

  const loadNotes = useCallback(() => {
    api<{ records: HealthRecord[] }>(`/doctor/appointments/${id}/records`)
      .then((d) => setNotes(d.records ?? []))
      .catch(() => setNotes([]));
  }, [id]);

  useEffect(loadNotes, [loadNotes]);

  useEffect(() => {
    if (!a?.network_id) return;
    api<{ allergies: Allergy[] }>(`/doctor/patients/${a.network_id}/allergies`)
      .then((d) => setAllergies(d.allergies ?? []))
      .catch(() => setAllergies([]));
  }, [a]);

  async function video() {
    setError("");
    try {
      const d = await api<{ meeting_url: string }>(`/consult/${id}/video`, {
        method: "POST",
        body: "{}",
      });
      window.open(d.meeting_url, "_blank", "noopener");
      setInfo("Video call started. The patient gets the link by text.");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function complete() {
    setError("");
    try {
      await api(`/doctor/appointments/${id}/complete`, {
        method: "POST",
        body: "{}",
      });
      forget();
      setA((x) => (x ? { ...x, status: "completed" } : x));
      setInfo("Visit completed.");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (!a) {
    return error ? (
      <div className={s.empty}>
        {error} <Link href="/doctor/appointments">Back to appointments</Link>
      </div>
    ) : (
      <p className={s.muted}>Loading visit...</p>
    );
  }

  const open = ["booked", "checked_in"].includes(a.status);
  const nid = a.network_id ?? "";

  return (
    <>
      <section className={s.patientBar}>
        <span className={`${s.avatar} ${s.bigAvatar}`}>
          {(a.patient_name ?? "?")
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className={s.grow}>
          <div className={s.row}>
            <h1 className={s.h1}>{a.patient_name}</h1>
            <span className={`${s.badge} ${s[tones[a.status]] ?? ""}`}>
              {words(a.status)}
            </span>
          </div>
          <p className={s.sub}>
            {nid}, {day(a.starts_at)} at {hour(a.starts_at)}
            {a.reason ? `, ${a.reason}` : ""}
          </p>
        </div>
        <div className={s.btns}>
          <Link href={chart(a)} className={s.ghost}>
            Full chart
          </Link>
          {open && (
            <>
              <button className={s.ghost} onClick={video}>
                Start video call
              </button>
              <button className={s.btn} onClick={complete}>
                Complete visit
              </button>
            </>
          )}
        </div>
      </section>

      {info && <p className={s.ok}>{info}</p>}
      {error && <p className={s.error}>{error}</p>}

      <div className={s.visitGrid}>
        <div className={s.card}>
          <div className={s.tabs}>
            {tabs.map(([k, label]) => (
              <button
                key={k}
                className={`${s.tab} ${tab === k ? s.tabOn : ""}`}
                onClick={() => setTab(k)}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === "note" && (
            <NoteForm nid={nid} appt={id} onDone={loadNotes} />
          )}
          {tab === "rx" && (
            <PrescribeForm nid={nid} appt={id} onDone={() => {}} />
          )}
          {tab === "lab" && <LabForm nid={nid} appt={id} onDone={() => {}} />}
          {tab === "chat" && <ChatBox id={id} me="doctor" />}
        </div>

        <aside className={s.side2}>
          <div className={`${s.card} ${allergies?.length ? s.alert : ""}`}>
            <div className={s.cardHead}>
              <h2>Allergies</h2>
            </div>
            {!allergies && <p className={s.muted}>Loading...</p>}
            {allergies?.length === 0 && (
              <p className={s.muted}>No known allergies.</p>
            )}
            <ul className={s.mini}>
              {(allergies ?? []).map((x) => (
                <li key={x.id}>
                  <div>
                    <b>{x.substance}</b>
                    <small>
                      {x.severity}
                      {x.reaction ? `, ${x.reaction}` : ""}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className={s.card}>
            <div className={s.cardHead}>
              <h2>Notes from this visit</h2>
            </div>
            {notes.length === 0 && (
              <p className={s.muted}>Nothing saved yet.</p>
            )}
            <div className={s.list}>
              {notes.map((r) => (
                <div key={r.id} className={s.noteBox}>
                  <b>{words(r.kind)}</b>
                  {Object.entries(r.data ?? {}).map(([k, v]) => (
                    <p key={k}>
                      <span>{words(k)}:</span> {String(v)}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}