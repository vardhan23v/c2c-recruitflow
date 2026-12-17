import { NextResponse } from "next/server";
// Gmail IMAP reply sync. Demo-safe: reports simulated status when IMAP creds absent.
export async function POST() {
  const configured = !!(process.env.GMAIL_EMAIL && process.env.GMAIL_APP_PASSWORD);
  return NextResponse.json({
    status: configured ? "configured" : "simulated",
    message: configured ? "IMAP credentials present — run automation/imap_reply_detector.py for the live scan (SINCE oldest pending)." : "Demo mode: no Gmail IMAP credentials — simulate a reply from the Reply Detection page.",
    syncedAt: new Date().toISOString(),
  });
}
