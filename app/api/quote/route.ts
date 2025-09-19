import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const esc = (v: string) => String(v ?? "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] as string));
const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;"><b>${esc(label)}</b></td><td style="padding:6px 10px;border-bottom:1px solid #eee;">${value || "-"}</td></tr>`;

export async function POST(req: Request) {
  let p: any;
  try { p = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  // Minimal-Validierung wie deine Zod-Schemafelder
  const required =
    p?.useCase && p?.complexity && typeof p?.durationSec === "number" && typeof p?.deadlineWeeks === "number" &&
    Array.isArray(p?.deliverables) && p.deliverables.length >= 1 && typeof p?.name === "string" && typeof p?.email === "string";

  if (!required) {
    return NextResponse.json({ error: "Pflichtfelder fehlen oder sind ungültig." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "Portfolio <onboarding@resend.dev>";
  const to = process.env.MAIL_TO || "florexhaj@hotmail.com";
  if (!apiKey) return NextResponse.json({ error: "RESEND_API_KEY not set" }, { status: 500 });

  const ucMap: Record<string, string> = {
    product_demo: "Produkt-/Packshot",
    logo_reveal: "Logo-Reveal",
    explainer: "Erklärvideo (3D)",
    ad: "Werbespot",
    other: "Sonstiges",
  };
  const cxMap: Record<string, string> = { basic: "Basic", advanced: "Advanced", cinematic: "Cinematic" };

  const summaryHtml =
    p.summaryHtml ||
    `
    <table style="width:100%;border-collapse:collapse;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;font-size:14px;">
      ${row("Projektart", ucMap[p.useCase] || p.useCase)}
      ${row("Komplexität", cxMap[p.complexity] || p.complexity)}
      ${row("Länge (Sek.)", String(p.durationSec))}
      ${row("Deadline (Wochen)", String(p.deadlineWeeks))}
      ${row("Deliverables", (p.deliverables || []).join(", "))}
      ${row("Notizen", p.notes || "")}
      ${row("Preisschätzung", p.estimate || "")}
      ${row("Kontakt – Name", p.name || "")}
      ${row("Kontakt – Firma", p.company || "")}
      ${row("Kontakt – E-Mail", p.email || "")}
    </table>
  `.trim();

  const subject = `Neue Projektanfrage: ${p.name}${p.company ? " @ " + p.company : ""}`;

  const html = `
  <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;line-height:1.55">
    <h2 style="margin:0 0 12px 0;">Neue Projektanfrage</h2>
    ${summaryHtml}
    <h3 style="margin:18px 0 8px 0;">Rohdaten</h3>
    <pre style="white-space:pre-wrap;border:1px solid #eee;border-radius:6px;padding:10px;background:#fafafa;">
${esc(JSON.stringify(p, null, 2))}
    </pre>
    <hr style="margin:18px 0"/>
    <small>Gesendet vom QuoteWizard</small>
  </div>`.trim();

  const text = `Neue Projektanfrage
Name: ${p.name}
Firma: ${p.company || "-"}
E-Mail: ${p.email || "-"}

Rohdaten:
${JSON.stringify(p, null, 2)}
`;

  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({
      from,
      to,
      subject,
      text,
      html,
      reply_to: p.email ? [p.email] : undefined, // Antworten direkt an Absender
    });
    if (error) {
      const msg = typeof error === "string" ? error : (error as any)?.message || JSON.stringify(error);
      return NextResponse.json({ error: msg }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const msg = e?.message || JSON.stringify(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

