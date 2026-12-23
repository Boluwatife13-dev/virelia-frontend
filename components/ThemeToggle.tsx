"use client";

import { useEffect, useState } from "react";
import s from "./site.module.css";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    const system = matchMedia("(prefers-color-scheme: dark)").matches;
    const on = saved ? saved === "dark" : system;
    document.documentElement.dataset.theme = on ? "dark" : "light";
    setDark(on);
  }, []);

  function toggle() {
    const next = !dark;
    const theme = next ? "dark" : "light";
    setDark(next);
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }

  return (
    <button
      className={s.toggle}
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? "☀" : "☾"}
    </button>
  );
}