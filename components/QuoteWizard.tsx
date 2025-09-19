"use client";
import { useMemo, useRef, useState } from "react";

/* ===================== Typen ===================== */

type UseCase = "product_demo" | "logo_reveal" | "explainer" | "ad" | "other";
type Complexity = "basic" | "advanced" | "cinematic";
type Deliverable = "mp4" | "prores" | "alpha" | "stills";

/** Struktur des Übersetzungs-Blocks t.qw aus messages/<locale>.json */
type QWDict = {
  steps: string[]; // z.B. ["Projekt", "Details", "Kontakt", "Übersicht"]
  labels: {
    useCase: string;
    complexity: string;
    duration: string;     // "Laufzeit (Sekunden)"
    deadline: string;     // "Deadline (Wochen)"
    deliverables: string; // "Deliverables / Formate"
    name: string;
    email: string;
    company: string;
  };
  buttons: { back: string; next: string; send: string };
  estimate: { label: string; note: string; currency: string };
  useCases: Record<UseCase, string>;
  complexities: Record<Complexity, string>;
  deliverableNames?: Record<Deliverable, string>; // optional – sonst Fallback im Code
  summary: { check: string; project: string; contact: string; formats: string };
};

type State = {
  useCase: UseCase;
  complexity: Complexity;
  durationSec: number;
  deadlineWeeks: number;
  deliverables: Deliverable[];
  name: string;
  email: string;
  company: string;
};

/* ===================== Initialwerte ===================== */

const initialState: State = {
  useCase: "product_demo",
  complexity: "basic",
  durationSec: 10,
  deadlineWeeks: 3,
  deliverables: ["mp4"], // erfüllt direkt die Zod-Bedingung "min 1"
  name: "",
  email: "",
  company: "",
};

/* ===================== Helpers ===================== */

const emailOk = (raw: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(raw.trim());

/** interne Kalkulation → UI zeigt NUR eine Range (ohne Stundensatz) */
function computeEstimate(s: State, currency: string) {
  const rate = 85; // intern
  let hours = 6 + s.durationSec * 0.55;

  const useCaseFactor: Record<UseCase, number> = {
    product_demo: 1.2,
    logo_reveal: 0.8,
    explainer: 1.1,
    ad: 1.5,
    other: 1.0,
  };
  hours *= useCaseFactor[s.useCase];

  const complexityFactor: Record<Complexity, number> = {
    basic: 1.0,
    advanced: 1.4,
    cinematic: 1.8,
  };
  hours *= complexityFactor[s.complexity];

  if (s.deliverables.includes("alpha")) hours += 2;
  if (s.deliverables.includes("prores")) hours += 1;
  if (s.deliverables.includes("stills")) hours += 1;

  if (s.deadlineWeeks < 1) hours *= 1.45;
  else if (s.deadlineWeeks < 2) hours *= 1.25;

  const min = Math.round(hours * 0.85) * rate;
  const max = Math.round(hours * 1.15) * rate;

  const fmt = (n: number) => `${currency} ${n.toLocaleString("de-CH")}`;
  return { text: `${fmt(min)} – ${fmt(max)}` };
}

function buildSummaryHtml(
  t: QWDict,
  s: State,
  estText: string,
  dNames: Record<Deliverable, string>
) {
  const esc = (v: any) =>
    String(v ?? "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] as string));
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;"><b>${k}</b></td><td style="padding:6px 10px;border-bottom:1px solid #eee;">${v || "-"}</td></tr>`;

  return `
  <table style="width:100%;border-collapse:collapse;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;font-size:14px;">
    ${row(t.labels.useCase, t.useCases[s.useCase])}
    ${row(t.labels.complexity, t.complexities[s.complexity])}
    ${row(t.labels.duration, String(s.durationSec))}
    ${row(t.labels.deadline, String(s.deadlineWeeks))}
    ${row(t.labels.deliverables, s.deliverables.map((d) => dNames[d]).join(", "))}
    ${row(t.estimate.label, estText)}
    ${row("Name", esc(s.name))}
    ${row("Company", esc(s.company))}
    ${row("Email", esc(s.email))}
  </table>`.trim();
}

async function submitQuote(payload: any) {
  const res = await fetch("/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({} as any));
  if (!res.ok) {
    const err =
      typeof data?.error === "string"
        ? data.error
        : data?.error?.message
        ? data.error.message
        : JSON.stringify(data?.error || { status: res.status, statusText: res.statusText });
    throw new Error(err);
  }
}

/* ===================== Komponente ===================== */

export default function QuoteWizard({ t }: { t: QWDict }) {
  const [step, setStep] = useState(0); // 0..3
  const [s, setS] = useState<State>(initialState);

  // Lokalisierte Namen für Deliverables, strikt typisiert:
  const deliverableNames: Record<Deliverable, string> =
    t.deliverableNames ?? { mp4: "MP4 (H.264)", prores: "ProRes", alpha: "Alpha", stills: "Stills" };

  const est = useMemo(() => computeEstimate(s, t.estimate.currency), [s, t.estimate.currency]);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const next = () => setStep((x) => Math.min(x + 1, 3));
  const back = () => setStep((x) => Math.max(x - 1, 0));

  async function handleSend() {
    const name = s.name.trim();
    const email = s.email.trim().toLowerCase();

    const emailValid = emailRef.current?.checkValidity?.() ?? emailOk(email);
    if (!name || !emailValid) {
      if (!name) nameRef.current?.reportValidity?.();
      if (!emailValid) emailRef.current?.reportValidity?.();
      alert(t.summary.check);
      return;
    }

    const deliverables = s.deliverables.length ? s.deliverables : (["mp4"] as Deliverable[]);
    const summaryHtml = buildSummaryHtml(t, { ...s, deliverables }, est.text, deliverableNames);

    const payload = {
      useCase: s.useCase,
      complexity: s.complexity,
      durationSec: Number(s.durationSec),
      deadlineWeeks: Number(s.deadlineWeeks),
      deliverables,
      name,
      email,
      company: s.company.trim(),
      estimate: est.text,
      summaryHtml,
    };

    try {
      await submitQuote(payload);
      alert("Danke! / Thanks!"); // kurzer neutraler Hinweis
      // Optional Reset:
      // setS(initialState); setStep(0);
    } catch (e: any) {
      alert(e?.message || "Send failed.");
    }
  }

  return (
    <div className="space-y-4">
      {/* Fortschritt */}
      <div className="flex items-center gap-2 text-sm text-gray-300">
        {t.steps.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`h-2 w-8 rounded-full ${i <= step ? "bg-white/80" : "bg-white/20"}`} />
            <span className={i === step ? "font-semibold" : "opacity-70 hidden md:inline"}>{label}</span>
            {i < t.steps.length - 1 && <span className="opacity-30">›</span>}
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        {/* Step 0 — Projekt */}
        {step === 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">{t.labels.useCase}</label>
              <select
                className="input"
                value={s.useCase}
                onChange={(e) => setS({ ...s, useCase: e.target.value as UseCase })}
              >
                <option value="product_demo">{t.useCases.product_demo}</option>
                <option value="logo_reveal">{t.useCases.logo_reveal}</option>
                <option value="explainer">{t.useCases.explainer}</option>
                <option value="ad">{t.useCases.ad}</option>
                <option value="other">{t.useCases.other}</option>
              </select>
            </div>

            <div>
              <label className="label">{t.labels.complexity}</label>
              <select
                className="input"
                value={s.complexity}
                onChange={(e) => setS({ ...s, complexity: e.target.value as Complexity })}
              >
                <option value="basic">{t.complexities.basic}</option>
                <option value="advanced">{t.complexities.advanced}</option>
                <option value="cinematic">{t.complexities.cinematic}</option>
              </select>
            </div>
          </div>
        )}

        {/* Step 1 — Zeit & Länge */}
        {step === 1 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">{t.labels.duration}</label>
              <select
                className="input"
                value={String(s.durationSec)}
                onChange={(e) => setS({ ...s, durationSec: Number(e.target.value) })}
              >
                {[5, 10, 15, 30, 60, 90].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t.labels.deadline}</label>
              <select
                className="input"
                value={String(s.deadlineWeeks)}
                onChange={(e) => setS({ ...s, deadlineWeeks: Number(e.target.value) })}
              >
                {[1, 2, 3, 4, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 2 — Deliverables */}
        {step === 2 && (
          <div className="grid gap-3">
            <label className="label">{t.labels.deliverables}</label>
            <div className="grid grid-cols-2 gap-2">
              {(["mp4", "prores", "alpha", "stills"] as Deliverable[]).map((d) => (
                <label key={d} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={s.deliverables.includes(d)}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setS((p) => ({
                        ...p,
                        deliverables: on
                          ? ([...p.deliverables, d] as Deliverable[])
                          : (p.deliverables.filter((x) => x !== d) as Deliverable[]),
                      }));
                    }}
                  />
                  <span>{deliverableNames[d]}</span>
                </label>
              ))}
            </div>

            <div className="text-sm text-gray-300">
              <span className="font-semibold">{t.estimate.label}:</span> {est.text}{" "}
              <span className="opacity-60">· {t.estimate.note}</span>
            </div>
          </div>
        )}

        {/* Step 3 — Kontakt & Übersicht */}
        {step === 3 && (
          <div className="grid gap-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="label">{t.labels.name} *</label>
                <input
                  ref={nameRef}
                  className="input"
                  required
                  value={s.name}
                  onChange={(e) => setS({ ...s, name: e.target.value })}
                />
              </div>
              <div className="md:col-span-1">
                <label className="label">{t.labels.email} *</label>
                <input
                  ref={emailRef}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className="input"
                  required
                  value={s.email}
                  onChange={(e) => setS({ ...s, email: e.target.value })}
                />
              </div>
              <div className="md:col-span-1">
                <label className="label">{t.labels.company}</label>
                <input
                  className="input"
                  value={s.company}
                  onChange={(e) => setS({ ...s, company: e.target.value })}
                />
              </div>
            </div>

            {/* Übersichtstabelle */}
            <div className="rounded-lg border border-white/10 overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    [t.labels.useCase, t.useCases[s.useCase]],
                    [t.labels.complexity, t.complexities[s.complexity]],
                    [t.labels.duration, String(s.durationSec)],
                    [t.labels.deadline, String(s.deadlineWeeks)],
                    [t.labels.deliverables, s.deliverables.map((d) => deliverableNames[d]).join(", ")],
                    [t.estimate.label, est.text],
                    ["Name", s.name || "-"],
                    ["Company", s.company || "-"],
                    ["Email", s.email || "-"],
                  ].map(([k, v]) => (
                    <tr key={k as string} className="border-b border-white/10">
                      <td className="p-2 font-semibold">{k}</td>
                      <td className="p-2">{(v as string) || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Navigation & Schätzung */}
      <div className="flex items-center justify-between">
        <button className="button" onClick={back} disabled={step === 0}>
          {t.buttons.back}
        </button>

        <div className="text-right">
          <div className="text-sm text-gray-300">
            <span className="font-semibold">{t.estimate.label}:</span> {est.text}
          </div>

          {step < 3 ? (
            <button className="button mt-2" onClick={next}>
              {t.buttons.next}
            </button>
          ) : (
            <button className="button mt-2" onClick={handleSend}>
              {t.buttons.send}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
