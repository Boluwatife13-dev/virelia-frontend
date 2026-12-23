"use client";

import { FormEvent, useState } from "react";
import s from "./contact.module.css";

const api = process.env.NEXT_PUBLIC_API_URL;

type State = "idle" | "sending" | "sent" | "failed";

export default function ContactForm() {
  const [state, setState] = useState<State>("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setState("sending");

    try {
      const res = await fetch(`${api}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  return (
    <form className={s.inner} onSubmit={submit}>
      <div className={s.two}>
        <label className={s.field}>
          Full name
          <input name="name" required />
        </label>
        <label className={s.field}>
          Email
          <input name="email" type="email" required />
        </label>
      </div>
      <label className={s.field}>
        I am a
        <select name="topic" defaultValue="patient">
          <option value="patient">Patient</option>
          <option value="hospital">Hospital or clinic</option>
          <option value="other">Something else</option>
        </select>
      </label>
      <label className={s.field}>
        Message
        <textarea name="message" rows={5} required />
      </label>
      <button className={s.send} disabled={state === "sending"}>
        {state === "sending" ? "Sending..." : "Send message"}
      </button>
      {state === "sent" && (
        <p className={s.ok}>Thanks. We will get back to you soon.</p>
      )}
      {state === "failed" && (
        <p className={s.bad}>Message not sent. Please try again.</p>
      )}
    </form>
  );
}