"use client";

import { useEffect, useState } from "react";
import ChatBox from "@/components/dash/ChatBox";
import s from "@/components/dash/dash.module.css";
import { useVisits } from "@/lib/doctor";
import { day } from "@/lib/format";
import type { Appointment } from "@/lib/types";

export default function Messages() {
  const { list, error } = useVisits(-7, 1);
  const [open, setOpen] = useState<Appointment | null>(null);
  const visits = (list ?? []).filter((a) => a.status !== "cancelled");

  useEffect(() => {
    if (!open && visits[0]) setOpen(visits[0]);
  }, [visits, open]);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Messages</h1>
          <p className={s.sub}>Chat with patients about their visits.</p>
        </div>
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && !error && <p className={s.muted}>Loading...</p>}
      {list && visits.length === 0 && (
        <div className={s.empty}>No visits in the last week.</div>
      )}

      {visits.length > 0 && (
        <div className={s.chat}>
          <div className={s.threads}>
            {visits.map((v) => (
              <button
                key={v.id}
                className={`${s.thread} ${open?.id === v.id ? s.threadOn : ""}`}
                onClick={() => setOpen(v)}
              >
                <b>{v.patient_name}</b>
                <small>
                  {day(v.starts_at)}
                  {v.reason ? `, ${v.reason}` : ""}
                </small>
              </button>
            ))}
          </div>
          {open && <ChatBox key={open.id} id={open.id} me="doctor" />}
        </div>
      )}
    </>
  );
}