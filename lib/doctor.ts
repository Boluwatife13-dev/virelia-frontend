"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { iso, shift } from "@/lib/format";
import type { Appointment } from "@/lib/types";

const cache = new Map<string, { at: number; job: Promise<Appointment[]> }>();

export function forget() {
  cache.clear();
}

export function day(date: string, fresh = false) {
  const hit = cache.get(date);
  if (hit && !fresh && Date.now() - hit.at < 60000) return hit.job;
  const job = api<{ appointments: Appointment[] }>(
    `/doctor/appointments?date=${date}`,
  ).then((d) => d.appointments ?? []);
  job.catch(() => cache.delete(date));
  cache.set(date, { at: Date.now(), job });
  return job;
}

export function useVisits(from: number, to: number) {
  const [list, setList] = useState<Appointment[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const dates = [];
    for (let n = from; n <= to; n++) dates.push(iso(shift(n)));
    Promise.all(dates.map((d) => day(d)))
      .then((all) =>
        setList(
          all.flat().sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
        ),
      )
      .catch((e: Error) => setError(e.message));
  }, [from, to]);

  return { list, error };
}

export function chart(a: Appointment) {
  const q = new URLSearchParams({ name: a.patient_name ?? "" });
  return `/doctor/patients/${a.network_id}?${q}`;
}

export function visit(a: Appointment) {
  return `/doctor/visit/${a.id}?date=${iso(new Date(a.starts_at))}`;
}