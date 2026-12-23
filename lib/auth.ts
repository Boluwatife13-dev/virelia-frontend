import { api } from "@/lib/api";

export const homes: Record<string, string> = {
  patient: "/patient",
  doctor: "/doctor",
  front_desk: "/desk",
  hospital_admin: "/hospital",
  platform_admin: "/admin",
};

export async function home() {
  const me = await api<{ role: string }>("/auth/me");
  const next = new URLSearchParams(window.location.search).get("next");
  const base = homes[me.role] ?? "/";
  return next && next.startsWith(base) && !next.startsWith("//") ? next : base;
}

export function strength(p: string) {
  let n = 0;
  if (p.length >= 8) n++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) n++;
  if (/\d/.test(p)) n++;
  if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) n++;
  return n;
}

export const words = ["Too short", "Weak", "Fair", "Good", "Strong"];