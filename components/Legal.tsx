import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import s from "@/app/info.module.css";

export type Part = { id: string; title: string; body: ReactNode };

export default function Legal({
  tag,
  title,
  intro,
  summary,
  parts,
}: {
  tag: string;
  title: string;
  intro: string;
  summary: ReactNode;
  parts: Part[];
}) {
  return (
    <div className={s.page}>
      <Navbar />
      <section className={s.hero}>
        <span className={s.tag}>{tag}</span>
        <h1>{title}</h1>
        <p>{intro}</p>
        <p className={s.updated}>Last updated 24 December 2026</p>
      </section>
      <section className={s.body}>
        <div className={s.legal}>
          <nav className={s.toc}>
            <b>On this page</b>
            {parts.map((p) => (
              <a key={p.id} href={`#${p.id}`}>
                {p.title}
              </a>
            ))}
          </nav>
          <article className={s.doc}>
            <div className={s.summary}>{summary}</div>
            {parts.map((p) => (
              <section key={p.id} id={p.id}>
                <h2>{p.title}</h2>
                {p.body}
              </section>
            ))}
          </article>
        </div>
      </section>
      <Footer />
    </div>
  );
}