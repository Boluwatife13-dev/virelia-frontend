import type { ReactNode } from "react";
import s from "@/app/onboard.module.css";

export function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export const tick = "M5 12l5 5L20 7";

type Point = { d: string; title: string; text: string };

export function Side({
  title,
  text,
  points,
  foot,
}: {
  title: string;
  text: string;
  points: Point[];
  foot?: ReactNode;
}) {
  return (
    <aside className={s.side}>
      <h1>{title}</h1>
      <p>{text}</p>
      <ul className={s.points}>
        {points.map((p) => (
          <li key={p.title}>
            <span className={s.pointIcon}>
              <Icon d={p.d} />
            </span>
            <div>
              <b>{p.title}</b>
              <small>{p.text}</small>
            </div>
          </li>
        ))}
      </ul>
      {foot && <div className={s.sideFoot}>{foot}</div>}
    </aside>
  );
}