"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, image } from "@/lib/api";
import s from "./dash.module.css";

export type Me = {
  role: string;
  first_name: string;
  last_name: string;
  user: { id: string; email: string; phone: string };
  patient?: {
    network_id: string;
    state: string | null;
    address: string | null;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
  };
};

export type NavItem = {
  label: string;
  href: string;
  d: string;
  group?: string;
};

const MeContext = createContext<Me | null>(null);

const PicContext = createContext({ pic: "", reload: () => {} });

export function useMe() {
  return useContext(MeContext) as Me;
}

export function usePic() {
  return useContext(PicContext);
}

export function Avatar({
  me,
  pic,
  className,
}: {
  me: Me;
  pic: string;
  className: string;
}) {
  const initials = `${me.first_name[0] ?? ""}${me.last_name[0] ?? ""}`;

  return (
    <span className={className}>
      {pic ? <img src={pic} alt="" /> : initials}
    </span>
  );
}

export function Svg({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

function crumb(path: string) {
  const part = path.split("/")[2] ?? "";
  return part ? part[0].toUpperCase() + part.slice(1) : "Dashboard";
}

const icons = {
  sun: "M12 3v2M12 19v2M5 5l1.5 1.5M17.5 17.5 19 19M3 12h2M19 12h2M5 19l1.5-1.5M17.5 6.5 19 5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
  menu: "M4 6h16M4 12h16M4 18h16",
  out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
};

function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    const sys = matchMedia("(prefers-color-scheme: dark)").matches;
    const on = saved ? saved === "dark" : sys;
    document.documentElement.dataset.theme = on ? "dark" : "light";
    setDark(on);
  }, []);

  function flip() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  }

  return { dark, flip };
}

export default function Shell({
  role,
  items,
  children,
}: {
  role: string;
  items: NavItem[];
  children: ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const [me, setMe] = useState<Me | null>(null);
  const [denied, setDenied] = useState(false);
  const [unread, setUnread] = useState(0);
  const [menu, setMenu] = useState(false);
  const [pic, setPic] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    api<Me>("/auth/me")
      .then((m) => (m.role === role ? setMe(m) : setDenied(true)))
      .catch(() => router.replace("/login"));
  }, [role, router]);

  useEffect(() => {
    if (!me) return;
    api<{ unread: number }>("/notifications/unread")
      .then((d) => setUnread(d.unread))
      .catch(() => null);
  }, [me, path]);

  useEffect(() => {
    if (!me) return;
    let url = "";
    image("/me/avatar").then((u) => {
      url = u;
      setPic(u);
    });
    return () => URL.revokeObjectURL(url);
  }, [me, tick]);

  useEffect(() => setMenu(false), [path]);

  async function logout() {
    await api("/auth/logout", { method: "POST", body: "{}" }).catch(() => null);
    router.replace("/login");
  }

  if (denied) {
    return (
      <div className={s.center}>
        <h1>This area is not for you</h1>
        <p>Log in with the right account to open it.</p>
        <Link href="/" className={s.btn}>
          Go home
        </Link>
      </div>
    );
  }

  if (!me) {
    return (
      <div className={s.center}>
        <div className={s.spinner} />
      </div>
    );
  }

  const home = items[0].href;
  const isOn = (href: string) =>
    path === href || (href !== home && path.startsWith(href));
  const current = items.find((i) => isOn(i.href));
  const base = home.replace(/\/$/, "");

  return (
    <MeContext.Provider value={me}>
      <PicContext.Provider value={{ pic, reload: () => setTick((t) => t + 1) }}>
        <div className={s.shell}>
          <aside className={`${s.side} ${menu ? s.sideOpen : ""}`}>
            <Link href="/" className={s.logo}>
              <span className={s.mark}>V</span>
              Virelia
            </Link>

            <nav className={s.nav}>
              {items.map((i, n) => (
                <div key={i.href}>
                  {i.group && i.group !== items[n - 1]?.group && (
                    <p className={s.group}>{i.group}</p>
                  )}
                  <Link
                    href={i.href}
                    className={`${s.link} ${isOn(i.href) ? s.active : ""}`}
                  >
                    <Svg d={i.d} />
                    {i.label}
                  </Link>
                </div>
              ))}
            </nav>

            <div className={s.sideFoot}>
              <Avatar me={me} pic={pic} className={s.avatar} />
              <div className={s.who}>
                <b>
                  {me.first_name} {me.last_name}
                </b>
                <small>{me.user.email}</small>
              </div>
              <button
                className={s.iconBtn}
                onClick={logout}
                aria-label="Log out"
                title="Log out"
              >
                <Svg d={icons.out} />
              </button>
            </div>
          </aside>

          {menu && <div className={s.scrim} onClick={() => setMenu(false)} />}

          <div className={s.body}>
            <header className={s.top}>
              <button
                className={`${s.iconBtn} ${s.burger}`}
                onClick={() => setMenu(true)}
                aria-label="Open menu"
              >
                <Svg d={icons.menu} />
              </button>
              <p className={s.crumb}>{current?.label ?? crumb(path)}</p>
              <div className={s.topRight}>
                <button
                  className={s.iconBtn}
                  onClick={theme.flip}
                  aria-label="Switch theme"
                  title={theme.dark ? "Light mode" : "Dark mode"}
                >
                  <Svg d={theme.dark ? icons.sun : icons.moon} />
                </button>
                <Link
                  href={`${base}/notifications`}
                  className={s.iconBtn}
                  aria-label="Notifications"
                >
                  <Svg d={icons.bell} />
                  {unread > 0 && <span className={s.dot}>{unread}</span>}
                </Link>
                <Link href={`${base}/settings`} aria-label="Settings">
                  <Avatar me={me} pic={pic} className={s.avatar} />
                </Link>
              </div>
            </header>
            <main className={s.main}>{children}</main>
          </div>
        </div>
      </PicContext.Provider>
    </MeContext.Provider>
  );
}