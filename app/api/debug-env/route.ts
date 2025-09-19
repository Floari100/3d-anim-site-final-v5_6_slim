import { NextResponse } from "next/server";
export const runtime = "nodejs";

export async function GET() {
  const key = process.env.RESEND_API_KEY || "";
  const from = process.env.MAIL_FROM || "";
  const to = process.env.MAIL_TO || "";
  return NextResponse.json({
    hasKey: !!key,
    keyPrefix: key ? key.slice(0, 5) + "…" : null, // nur zur Kontrolle, nicht den ganzen Key loggen
    from,
    to
  });
}
