import { NextResponse } from "next/server";
import { z } from "zod";

// Gmail SMTP endpoint (server-side). Without credentials it reports demo mode
// instead of pretending to deliver. Never sends without explicit approval flag.
const noCrlf = (v: string) => !/[\r\n]/.test(v);
const body = z.object({
  to: z.string().email().refine(noCrlf, "Invalid recipient"),
  subject: z.string().min(1).max(300).refine(noCrlf, "Subject must not contain line breaks"),
  text: z.string().min(1).max(20000), approved: z.literal(true), mode: z.enum(["test", "live"]),
});
export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid or unapproved payload" }, { status: 400 });
  const configured = !!(process.env.GMAIL_EMAIL && process.env.GMAIL_APP_PASSWORD);
  if (!configured || p.data.mode === "test") {
    return NextResponse.json({ status: "simulated", message: p.data.mode === "test" ? "Test mode: recorded, not delivered." : "Demo mode: Gmail credentials not configured on server — message simulated, not delivered." });
  }
  // Live path: implement STARTTLS (587) -> SSL (465) fallback with nodemailer in deployment (see README).
  return NextResponse.json({ status: "configured-not-dispatched", message: "Gmail credentials present; run the automation worker for SMTP dispatch. Nothing was sent by this route." }, { status: 501 });
}
