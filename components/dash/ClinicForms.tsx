"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api";
import s from "./dash.module.css";

type Props = { nid: string; appt?: string; onDone: () => void };

function values(form: HTMLFormElement) {
  const out: Record<string, string> = {};
  new FormData(form).forEach((v, k) => {
    if (String(v).trim()) out[k] = String(v).trim();
  });
  return out;
}

function useSend() {
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function run(job: () => Promise<string>) {
    setBusy(true);
    setOk("");
    setError("");
    try {
      setOk(await job());
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, ok, error, setError, run };
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={s.field}>
      {label}
      {children}
    </label>
  );
}

function Status({ ok, error }: { ok: string; error: string }) {
  return (
    <>
      {ok && <p className={s.ok}>{ok}</p>}
      {error && <p className={s.error}>{error}</p>}
    </>
  );
}

const noteFields: Record<string, [string, string][]> = {
  visit: [
    ["complaint", "Complaint"],
    ["findings", "Findings"],
    ["plan", "Plan"],
  ],
  vitals: [
    ["blood_pressure", "Blood pressure"],
    ["pulse", "Pulse"],
    ["temperature", "Temperature (°C)"],
    ["weight", "Weight (kg)"],
    ["spo2", "Oxygen (%)"],
  ],
  diagnosis: [
    ["diagnosis", "Diagnosis"],
    ["notes", "Notes"],
  ],
  note: [["note", "Note"]],
};

export function NoteForm({ nid, appt, onDone }: Props) {
  const [kind, setKind] = useState("visit");
  const f = useSend();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = values(form);
    if (!Object.keys(data).length) {
      f.setError("Fill in at least one field.");
      return;
    }
    const done = await f.run(async () => {
      await api("/doctor/records", {
        method: "POST",
        body: JSON.stringify({
          patient_network_id: nid,
          appointment_id: appt,
          kind,
          data,
        }),
      });
      return "Saved to the patient's record.";
    });
    if (done) {
      form.reset();
      onDone();
    }
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.tabs}>
        {Object.keys(noteFields).map((k) => (
          <button
            type="button"
            key={k}
            className={`${s.tab} ${kind === k ? s.tabOn : ""}`}
            onClick={() => setKind(k)}
          >
            {k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>
      <div className={kind === "vitals" ? s.grid2 : s.form}>
        {noteFields[kind].map(([name, label]) => (
          <Field key={name} label={label}>
            {kind === "vitals" ? (
              <input className={s.input} name={name} />
            ) : (
              <textarea className={s.input} name={name} rows={3} />
            )}
          </Field>
        ))}
      </div>
      <Status ok={f.ok} error={f.error} />
      <div>
        <button className={s.btn} disabled={f.busy}>
          {f.busy ? "Saving..." : "Save to record"}
        </button>
      </div>
    </form>
  );
}

type Drug = {
  drug_name: string;
  dose: string;
  frequency: string;
  duration_days: string;
  instructions: string;
};

const blank: Drug = {
  drug_name: "",
  dose: "",
  frequency: "",
  duration_days: "",
  instructions: "",
};

export function PrescribeForm({ nid, appt, onDone }: Props) {
  const [items, setItems] = useState<Drug[]>([{ ...blank }]);
  const [notes, setNotes] = useState("");
  const [clash, setClash] = useState<string[]>([]);
  const [override, setOverride] = useState("");
  const f = useSend();

  function edit(i: number, key: keyof Drug, v: string) {
    setItems(items.map((d, n) => (n === i ? { ...d, [key]: v } : d)));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const done = await f.run(async () => {
      try {
        await api("/doctor/prescriptions", {
          method: "POST",
          body: JSON.stringify({
            patient_network_id: nid,
            appointment_id: appt,
            notes,
            allergy_override: override,
            items: items.map((d) => ({
              ...d,
              duration_days: Number(d.duration_days),
              instructions: d.instructions || undefined,
            })),
          }),
        });
      } catch (err) {
        const list = err instanceof ApiError && err.data.allergies;
        if (err instanceof ApiError && err.status === 409 && list) {
          setClash(
            (list as { substance?: string }[]).map((a) =>
              String(a.substance ?? a),
            ),
          );
        }
        throw err;
      }
      return "Prescription saved.";
    });
    if (done) {
      setItems([{ ...blank }]);
      setNotes("");
      setClash([]);
      setOverride("");
      onDone();
    }
  }

  return (
    <form className={s.form} onSubmit={submit}>
      {items.map((d, i) => (
        <div key={i} className={s.drugBox}>
          <div className={s.grid2}>
            <Field label="Medicine">
              <input
                className={s.input}
                value={d.drug_name}
                onChange={(e) => edit(i, "drug_name", e.target.value)}
                required
              />
            </Field>
            <Field label="Dose">
              <input
                className={s.input}
                value={d.dose}
                placeholder="500mg"
                onChange={(e) => edit(i, "dose", e.target.value)}
                required
              />
            </Field>
            <Field label="How often">
              <input
                className={s.input}
                value={d.frequency}
                placeholder="Twice daily"
                onChange={(e) => edit(i, "frequency", e.target.value)}
                required
              />
            </Field>
            <Field label="Days">
              <input
                className={s.input}
                type="number"
                min={1}
                max={365}
                value={d.duration_days}
                onChange={(e) => edit(i, "duration_days", e.target.value)}
                required
              />
            </Field>
          </div>
          <Field label="Instructions (optional)">
            <input
              className={s.input}
              value={d.instructions}
              placeholder="Take after food"
              onChange={(e) => edit(i, "instructions", e.target.value)}
            />
          </Field>
          {items.length > 1 && (
            <button
              type="button"
              className={s.ghost}
              onClick={() => setItems(items.filter((_, n) => n !== i))}
            >
              Remove medicine
            </button>
          )}
        </div>
      ))}
      <div>
        <button
          type="button"
          className={s.ghost}
          onClick={() => setItems([...items, { ...blank }])}
        >
          + Add another medicine
        </button>
      </div>
      <Field label="Notes for the patient (optional)">
        <textarea
          className={s.input}
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Field>
      {clash.length > 0 && (
        <div className={s.warn}>
          <b>Allergy warning</b>
          <p>This patient is allergic to: {clash.join(", ")}.</p>
          <Field label="To prescribe anyway, give a reason">
            <input
              className={s.input}
              value={override}
              onChange={(e) => setOverride(e.target.value)}
            />
          </Field>
        </div>
      )}
      <Status ok={f.ok} error={clash.length ? "" : f.error} />
      <div>
        <button className={s.btn} disabled={f.busy}>
          {f.busy ? "Saving..." : "Save prescription"}
        </button>
      </div>
    </form>
  );
}

export function LabForm({ nid, appt, onDone }: Props) {
  const f = useSend();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = values(form);
    const done = await f.run(async () => {
      await api("/doctor/labs", {
        method: "POST",
        body: JSON.stringify({
          patient_network_id: nid,
          appointment_id: appt,
          ...v,
        }),
      });
      return "Lab test ordered.";
    });
    if (done) {
      form.reset();
      onDone();
    }
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.grid2}>
        <Field label="Test">
          <input
            className={s.input}
            name="test_name"
            placeholder="Full blood count"
            required
          />
        </Field>
        <Field label="Urgency">
          <select className={s.input} name="urgency">
            <option value="routine">Routine</option>
            <option value="urgent">Urgent</option>
          </select>
        </Field>
      </div>
      <Field label="Notes for the lab (optional)">
        <textarea className={s.input} name="notes" rows={2} />
      </Field>
      <Status ok={f.ok} error={f.error} />
      <div>
        <button className={s.btn} disabled={f.busy}>
          {f.busy ? "Ordering..." : "Order test"}
        </button>
      </div>
    </form>
  );
}

export function AllergyForm({ nid, onDone }: Props) {
  const f = useSend();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = values(form);
    const done = await f.run(async () => {
      await api(`/doctor/patients/${nid}/allergies`, {
        method: "POST",
        body: JSON.stringify(v),
      });
      return "Allergy added.";
    });
    if (done) {
      form.reset();
      onDone();
    }
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.grid2}>
        <Field label="Allergic to">
          <input
            className={s.input}
            name="substance"
            placeholder="Penicillin"
            required
          />
        </Field>
        <Field label="Severity">
          <select className={s.input} name="severity">
            <option value="mild">Mild</option>
            <option value="moderate">Moderate</option>
            <option value="severe">Severe</option>
          </select>
        </Field>
      </div>
      <Field label="Reaction (optional)">
        <input className={s.input} name="reaction" placeholder="Rash" />
      </Field>
      <Status ok={f.ok} error={f.error} />
      <div>
        <button className={s.btn} disabled={f.busy}>
          Add allergy
        </button>
      </div>
    </form>
  );
}

export function VaccineForm({ nid, onDone }: Props) {
  const f = useSend();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = values(form);
    const done = await f.run(async () => {
      await api(`/doctor/patients/${nid}/immunisations`, {
        method: "POST",
        body: JSON.stringify({ ...v, dose_number: Number(v.dose_number) }),
      });
      return "Vaccination recorded.";
    });
    if (done) {
      form.reset();
      onDone();
    }
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.grid2}>
        <Field label="Vaccine">
          <input className={s.input} name="vaccine" required />
        </Field>
        <Field label="Dose number">
          <input
            className={s.input}
            name="dose_number"
            type="number"
            min={1}
            max={10}
            defaultValue={1}
            required
          />
        </Field>
        <Field label="Given on">
          <input className={s.input} name="given_on" type="date" required />
        </Field>
        <Field label="Next dose due (optional)">
          <input className={s.input} name="next_due" type="date" />
        </Field>
      </div>
      <Field label="Batch number (optional)">
        <input className={s.input} name="batch_no" />
      </Field>
      <Status ok={f.ok} error={f.error} />
      <div>
        <button className={s.btn} disabled={f.busy}>
          Record vaccination
        </button>
      </div>
    </form>
  );
}