"use client";

import { api } from "@/lib/api";
import type { Appointment } from "@/lib/types";

export function deskDay(date: string) {
  return api<{ appointments: Appointment[] }>(
    `/appointments?date=${date}`,
  ).then((d) =>
    (d.appointments ?? []).sort((a, b) =>
      a.starts_at.localeCompare(b.starts_at),
    ),
  );
}

export function bookLink(nid: string, name: string) {
  return `/desk/book?${new URLSearchParams({ nid, name })}`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

export function phone(v: string) {
  const d = v.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d;
  if (d.startsWith("0")) return `+234${d.slice(1)}`;
  if (d.startsWith("234")) return `+${d}`;
  return d;
}

export function query() {
  return new URLSearchParams(
    typeof window === "undefined" ? "" : window.location.search,
  );
}