"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { api } from "@/lib/api";
import { hour } from "@/lib/format";
import type { Message } from "@/lib/types";
import s from "./dash.module.css";

export default function ChatBox({ id, me }: { id: string; me: string }) {
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    api<{ messages: Message[] }>(`/consult/${id}/messages`)
      .then((d) => setMsgs(d.messages ?? []))
      .catch((e: Error) => setError(e.message));
  }, [id]);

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
    if (!text.trim()) return;
    setError("");
    try {
      await api(`/consult/${id}/messages`, {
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
    <div className={s.room}>
      <div className={s.msgs}>
        {error && <p className={s.error}>{error}</p>}
        {msgs.length === 0 && (
          <p className={s.muted}>No messages yet. Say hello.</p>
        )}
        {msgs.map((m) => (
          <div
            key={m.id}
            className={`${s.bubble} ${m.from === me ? s.mine : ""}`}
          >
            {m.body}
            <small>
              {m.from === me
                ? "You"
                : m.from === "doctor"
                  ? "Doctor"
                  : "Patient"}
              , {hour(m.created_at)}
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
  );
}