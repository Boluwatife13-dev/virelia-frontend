"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, hour } from "@/lib/format";
import type { Appointment, Message } from "@/lib/types";

export default function Messages() {
  const [visits, setVisits] = useState<Appointment[] | null>(null);
  const [open, setOpen] = useState<Appointment | null>(null);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<{ appointments: Appointment[] }>("/me/appointments")
      .then((d) => {
        const list = (d.appointments ?? []).sort((a, b) =>
          b.starts_at.localeCompare(a.starts_at),
        );
        setVisits(list);
        setOpen(list[0] ?? null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const load = useCallback(() => {
    if (!open) return;
    api<{ messages: Message[] }>(`/consult/${open.id}/messages`)
      .then((d) => setMsgs(d.messages ?? []))
      .catch((e: Error) => setError(e.message));
  }, [open]);

  useEffect(() => {
    setMsgs([]);
    setError("");
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [msgs]);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!open || !text.trim()) return;
    setError("");
    try {
      await api(`/consult/${open.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: text.trim() }),
      });
      setText("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Messages</h1>
          <p className={s.sub}>Talk to your doctor about a visit.</p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {visits && visits.length === 0 && (
        <div className={s.empty}>
          Messages open once you book a visit.{" "}
          <Link href="/hospitals">Find a hospital</Link>
        </div>
      )}

      {visits && visits.length > 0 && (
        <div className={s.chat}>
          <div className={s.threads}>
            {visits.map((v) => (
              <button
                key={v.id}
                className={`${s.thread} ${open?.id === v.id ? s.threadOn : ""}`}
                onClick={() => setOpen(v)}
              >
                <b>{v.doctor_name}</b>
                <small>
                  {day(v.starts_at)}, {v.facility_name}
                </small>
              </button>
            ))}
          </div>

          <div className={s.room}>
            <div className={s.msgs}>
              {msgs.length === 0 && (
                <p className={s.muted}>No messages yet. Say hello.</p>
              )}
              {msgs.map((m) => (
                <div
                  key={m.id}
                  className={`${s.bubble} ${m.from === "patient" ? s.mine : ""}`}
                >
                  {m.body}
                  <small>
                    {m.from === "patient" ? "You" : "Doctor"},{" "}
                    {hour(m.created_at)}
                  </small>
                </div>
              ))}
              <div ref={end} />
            </div>
            <form className={s.send} onSubmit={send}>
              <input
                className={s.input}
                value={text}
                maxLength={2000}
                placeholder="Write a message"
                onChange={(e) => setText(e.target.value)}
              />
              <button className={s.btn}>Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}