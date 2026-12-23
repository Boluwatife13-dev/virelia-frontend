"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import s from "@/components/dash/dash.module.css";
import { api } from "@/lib/api";
import { day, hour } from "@/lib/format";
import type { Notice } from "@/lib/types";

export default function Notifications() {
  const [list, setList] = useState<Notice[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ notifications: Notice[] }>("/notifications")
      .then((d) => setList(d.notifications ?? []))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function read(path: string) {
    try {
      await api(path, { method: "POST", body: "{}" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const unread = (list ?? []).filter((n) => !n.read_at).length;

  return (
    <>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>Notifications</h1>
          <p className={s.sub}>
            {unread ? `${unread} unread` : "You are all caught up."}
          </p>
        </div>
        {unread > 0 && (
          <button
            className={s.ghost}
            onClick={() => read("/notifications/read-all")}
          >
            Mark all as read
          </button>
        )}
      </div>

      {error && <p className={s.error}>{error}</p>}
      {!list && <p className={s.muted}>Loading...</p>}
      {list && list.length === 0 && (
        <div className={s.empty}>No notifications yet.</div>
      )}

      <div className={s.list}>
        {(list ?? []).map((n) => (
          <div key={n.id} className={`${s.item} ${n.read_at ? "" : s.unread}`}>
            <div className={s.row}>
              <p className={s.title}>{n.title}</p>
              <small className={s.muted}>
                {day(n.created_at)}, {hour(n.created_at)}
              </small>
            </div>
            <p className={s.muted}>{n.body}</p>
            <div className={s.btns}>
              {n.link && (
                <Link
                  href={n.link}
                  className={s.ghost}
                  onClick={() => read(`/notifications/${n.id}/read`)}
                >
                  Open
                </Link>
              )}
              {!n.read_at && (
                <button
                  className={s.ghost}
                  onClick={() => read(`/notifications/${n.id}/read`)}
                >
                  Mark as read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}