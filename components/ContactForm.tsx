"use client";
import { useState } from "react";

type TDict = {
  fields: { name: string; email: string; company: string; message: string };
  placeholders: { name: string; email: string; company: string; message: string };
  actions: { send: string };
  feedback: { success: string; error: string };
};

// Fallback-Texte, falls t nicht übergeben wird
const fallbackT: TDict = {
  fields: { name: "Name", email: "E‑Mail", company: "Firma", message: "Nachricht" },
  placeholders: { name: "Max Mustermann", email: "max@example.com", company: "Beispiel GmbH", message: "Kurz Ihr Anliegen…" },
  actions: { send: "Senden" },
  feedback: { success: "Danke! Ich melde mich in Kürze.", error: "Ups – bitte erneut versuchen." },
};

export default function ContactForm({ t }: { t?: TDict }) {
  const tt = t ?? fallbackT;
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || ""),
      company: String(formData.get("company") || ""),
      message: String(formData.get("message") || ""),
      email: String(formData.get("email") || ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({} as any));

      if (res.ok) {
        setStatus("ok");
        form.reset();
      } else {
        // Fehlertext robust herausziehen (nicht nur [object Object])
        const err =
          typeof (data as any)?.error === "string"
            ? (data as any).error
            : (data as any)?.error?.message
            ? (data as any).error.message
            : JSON.stringify((data as any)?.error || { status: res.status, statusText: res.statusText });
        console.error("Contact error:", data);
        alert(err);
        setStatus("err");
      }
    } catch (err: any) {
      console.error(err);
      alert("Keine Verbindung zum Server.");
      setStatus("err");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">{tt.fields.name}</label>
        <input id="name" name="name" required className="input" placeholder={tt.placeholders.name} />
      </div>

      
      <div>
        <label className="label" htmlFor="email">{tt.fields.email}</label>
        <input id="email" name="email" type="email" required className="input" placeholder={tt.placeholders.email} />
      </div>

<div>
        <label className="label" htmlFor="company">{tt.fields.company}</label>
        <input id="company" name="company" className="input" placeholder={tt.placeholders.company} />
      </div>

      <div>
        <label className="label" htmlFor="message">{tt.fields.message}</label>
        <textarea id="message" name="message" required rows={5} className="input" placeholder={tt.placeholders.message} />
      </div>

      <button type="submit" className="button">{tt.actions.send}</button>

      {status === "ok" && <div className="text-sm text-green-400">{tt.feedback.success}</div>}
      {status === "err" && <div className="text-sm text-red-400">{tt.feedback.error}</div>}
    </form>
  );
}
