import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

type Payload = { name: string; email?: string; company?: string; message: string };
const s = (v: any) => String(v ?? "").slice(0, 5000);
const esc = (v: string) => v.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] as string));

export async function POST(req: Request) {
  // Body lesen
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Payload validieren
  const payload: Payload = {
    email: s(body?.email),
    name: s(body?.name),
    company: s(body?.company),
    message: s(body?.message),
  };
  if (!payload.name || !payload.message) {
    return NextResponse.json({ error: "Missing name or message" }, { status: 400 });
  }

  // ENV prüfen
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "Portfolio <onboarding@resend.dev>";
  const to = process.env.MAIL_TO || "florexhaj@hotmail.com";
  if (!apiKey) {
    return NextResponse.json({ error: "RESEND_API_KEY not set" }, { status: 500 });
  }

  // Mail-Inhalte
  const subject = `Neue Kontaktanfrage: ${payload.name}${payload.company ? " @ " + payload.company : ""}`;
  const text = `Neue Anfrage
Name: ${payload.name}
E-Mail: ${payload.email || '-'}
Firma: ${payload.company || "-"}
  
${payload.message}`;

  const html = `
  <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;line-height:1.5">
    <h2>Neue Anfrage</h2>
    <p><b>Name:</b> ${esc(payload.name)}</p>
    <p><b>E‑Mail:</b> ${esc(payload.email || "-")}</p>
    <p><b>Firma:</b> ${esc(payload.company || "-")}</p>
    <p><b>Nachricht:</b><br/>${esc(payload.message).replace(/\n/g, "<br/>")}</p>
    <hr/><small>Gesendet von 3D-Portfolio Website</small>
  </div>`.trim();

  // Senden (nur Resend, kein SMTP-Fallback)
  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({ from, to, subject, text, html });

    if (error) {
      // Fehler sauber in Text wandeln (nicht [object Object])
      const msg =
        typeof error === "string"
          ? error
          : (error as any)?.message
          ? (error as any).message
          : JSON.stringify(error);
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const msg = e?.message || JSON.stringify(e);
    console.error("Resend error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
