"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Link2, LogOut, Printer, ShieldCheck, Unlink } from "lucide-react";
import { useApp, fmtDate, rel } from "@/lib/store";
import { classify, download, isRelevant, toCsv, uid } from "@/lib/services";
import { AreaTrend, Bars, Donut, LineRate } from "./Charts";
import { Badge, Btn, Card, Empty, Input, Label, ModeTag, SectionTitle, Select } from "./ui";

const countBy = (arr: string[]) => { const m = new Map<string, number>(); arr.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1)); return [...m].map(([label, value]) => ({ label, value })); };

export function Analytics() {
  const s = useApp();
  const [cand, setCand] = useState("All");
  const posts = s.posts;
  const relevant = posts.filter((p) => isRelevant(classify(p)));
  const rejected = posts.length - relevant.length;
  const scoped = cand === "All" ? s.outreach : s.outreach.filter((o) => o.candidate === cand);
  const sent = scoped.filter((o) => o.email_sent_status === "sent");
  const failed = scoped.filter((o) => o.email_sent_status === "failed");
  const replies = scoped.filter((o) => o.replied).length;
  const followups = scoped.reduce((n, o) => n + o.followup_count, 0);
  const byCand = countBy(s.outreach.map((o) => o.candidate));
  const tech = countBy(posts.flatMap((p) => p.technologies)).slice(0, 8);
  const states = countBy(posts.map((p) => p.state || p.country)).slice(0, 8);
  const trend = useMemo(() => Array.from({ length: 7 }, (_, i) => { const day = new Date(Date.now() - (6 - i) * 86400_000); const same = (iso: string) => new Date(iso).toDateString() === day.toDateString(); const sentD = sent.filter((o) => same(o.timestamp)).length; const repD = sent.filter((o) => o.replied && same(o.timestamp)).length; return { label: day.toLocaleDateString(undefined, { weekday: "short" }), Discovered: posts.filter((p) => same(p.discoveredAt)).length, Sent: sentD, rate: sentD ? Math.round((repD / sentD) * 100) : 0 }; }), [posts, sent]);
  const metrics = [
    { l: "Opportunities discovered", v: posts.length }, { l: "Relevant", v: relevant.length }, { l: "Rejected posts", v: rejected },
    { l: "Recruiter contacts extracted", v: s.recruiters.length }, { l: "Emails sent", v: sent.length }, { l: "Failed emails", v: failed.length },
    { l: "Recruiter replies", v: replies }, { l: "Follow-ups sent", v: followups },
    { l: "Response rate", v: `${sent.length ? Math.round((replies / sent.length) * 100) : 0}%` },
  ];
  const htmlReport = () => {
    const esc = (v: unknown) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
    const rows = metrics.map((m) => `<tr><td>${esc(m.l)}</td><td>${esc(m.v)}</td></tr>`).join("");
    const candRows = byCand.map((c) => `<tr><td>${esc(c.label)}</td><td>${c.value}</td></tr>`).join("");
    download("recruitflow-analytics.html", `<!doctype html><title>C2C RecruitFlow Analytics</title><style>body{font-family:system-ui;background:#0b0e11;color:#e8edf2;padding:32px}table{border-collapse:collapse;margin:16px 0}td,th{border:1px solid #232b33;padding:8px 14px}h1{color:#10b981}</style><h1>C2C RecruitFlow — Analytics Report</h1><p>Generated ${esc(new Date().toLocaleString())} · Demo/simulated data unless live integrations configured.</p><h2>Pipeline metrics</h2><table>${rows}</table><h2>Outreach by candidate</h2><table>${candRows}</table><h2>By technology</h2><p>${tech.map((t) => `${esc(t.label)}: ${t.value}`).join(" · ")}</p><h2>By US state</h2><p>${states.map((t) => `${esc(t.label)}: ${t.value}`).join(" · ")}</p>`, "text/html");
  };
  const csvReport = () => download("analytics.csv", toCsv(metrics.map((m) => ({ metric: m.l, value: m.v }))), "text/csv");
  return <div className="print:text-black">
    <SectionTitle title="Analytics & Reports" sub="Derived live from current workspace state (demo seed + your actions)." action={<div className="flex gap-2"><Select value={cand} onChange={(e) => setCand(e.target.value)}><option>All</option>{s.candidates.map((c) => <option key={c.id}>{c.name}</option>)}</Select><Btn variant="outline" onClick={csvReport}><Download size={14} /> CSV</Btn><Btn variant="outline" onClick={() => window.print()}><Printer size={14} /> Print</Btn><Btn onClick={htmlReport}><Download size={14} /> HTML report</Btn></div>} />
    {cand !== "All" && <p className="text-sm text-success mb-3">Showing outreach metrics for {cand} ({scoped.length} record(s), {replies} replies). Discovery counts remain workspace-wide.</p>}
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 mb-4">{metrics.map((m) => <Card key={m.l} className="p-4 print:border-neutral-300"><div className="text-xs text-muted">{m.l}</div><div className="text-2xl font-semibold mt-1">{m.v}</div></Card>)}</div>
    <div className="grid lg:grid-cols-2 gap-4">
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Discovery & sends (7 days)</h3><AreaTrend data={trend} k1="Discovered" k2="Sent" /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Email response rate</h3><LineRate data={trend} /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Technology-wise opportunities</h3><Bars data={tech} /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">State-wise distribution</h3><Bars data={states} color="#2dd4bf" /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Candidate-wise outreach</h3>{byCand.length ? <><Bars data={byCand} color="#38bdf8" /></> : <Empty text="No outreach yet." />}</Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Relevance split</h3><Donut data={[{ label: "Relevant", value: relevant.length }, { label: "Rejected", value: rejected }]} /><div className="flex justify-center gap-2"><Badge tone="green">Relevant {relevant.length}</Badge><Badge tone="red">Rejected {rejected}</Badge></div></Card>
    </div>
  </div>;
}

export function LinkedInAuth() {
  const s = useApp();
  const [err, setErr] = useState("");
  const [manual, setManual] = useState(false);
  const st = s.settings;
  const connect = () => { s.update((x) => ({ ...x, settings: { ...x.settings, linkedinConnected: true, linkedinLastLogin: new Date().toISOString() } })); setErr(""); s.setToast("LinkedIn session connected (demo)"); s.log("discover", "LinkedIn demo session connected"); };
  return <div>
    <SectionTitle title="LinkedIn Authentication" sub="Authorized sessions only — server-side encrypted browser state (Playwright session.json). Passwords and cookies are never stored in the browser or database." action={<ModeTag />} />
    <div className="grid md:grid-cols-2 gap-4 max-w-4xl">
      <Card className="p-5">
        <div className="flex items-center justify-between"><h3 className="font-semibold flex items-center gap-2"><Link2 size={17} className="text-accent" /> Session status</h3>
          {st.linkedinConnected ? <Badge tone="green">Connected</Badge> : <Badge tone="red">Disconnected</Badge>}</div>
        <dl className="mt-4 space-y-2 text-sm text-muted">
          <div className="flex justify-between"><dt>Account</dt><dd className="text-fg">recruiter.ops@example.com (demo)</dd></div>
          <div className="flex justify-between"><dt>Last successful connection</dt><dd className="text-fg">{st.linkedinLastLogin ? fmtDate(st.linkedinLastLogin) : "—"}</dd></div>
          <div className="flex justify-between"><dt>Session storage</dt><dd className="text-fg">Server-side, encrypted</dd></div>
          <div className="flex justify-between"><dt>Automation</dt><dd className="text-fg">Headful login → headless runs</dd></div>
        </dl>
        {err && <p className="mt-3 text-sm text-red-300 flex gap-1.5"><AlertTriangle size={15} className="shrink-0 mt-0.5" />{err}</p>}
        <div className="flex flex-wrap gap-2 mt-5">
          {st.linkedinConnected
            ? <Btn variant="danger" onClick={() => { s.update((x) => ({ ...x, settings: { ...x.settings, linkedinConnected: false } })); s.setToast("LinkedIn session disconnected"); }}><Unlink size={14} /> Disconnect session</Btn>
            : <Btn onClick={connect}><Link2 size={14} /> Connect LinkedIn (demo)</Btn>}
          <Btn variant="outline" onClick={() => setManual(!manual)}><LogOut size={14} /> Manual login fallback</Btn>
        </div>
      </Card>
      <Card className="p-5">
        <h3 className="font-semibold flex items-center gap-2"><ShieldCheck size={17} className="text-accent" /> Compliance guardrails</h3>
        <ul className="text-sm text-muted space-y-2 mt-3 list-disc pl-5">
          <li>No CAPTCHA / 2FA bypass — security prompts are completed manually by the user.</li>
          <li>No raw passwords in the database; no session cookies exposed to the frontend.</li>
          <li>Demo mode uses clearly-labelled simulated posts when live access is unavailable.</li>
          <li>Respect LinkedIn platform policies and rate limits.</li>
        </ul>
        {manual && <div className="mt-4 bg-bg border border-line rounded-lg p-3 text-sm space-y-2">
          <p className="font-medium">Manual fallback (live pipeline)</p>
          <ol className="list-decimal pl-5 text-muted space-y-1"><li>Run <code className="font-mono text-xs">python automation/linkedin_login.py</code> — a headful browser opens.</li><li>Sign in yourself and clear any checkpoint.</li><li>Script saves encrypted <code className="font-mono text-xs">session.json</code> server-side; subsequent discovery runs headless.</li></ol>
          <Btn variant="outline" onClick={() => setErr("Live browser login requires the Python automation service — demo session remains active.")}>Test connection</Btn>
        </div>}
        <div className="mt-4 flex gap-2"><Btn variant="outline" onClick={() => s.setView("discovery")}>Go to Job Discovery</Btn></div>
      </Card>
    </div>
  </div>;
}

export function SettingsView() {
  const s = useApp(); const st = s.settings;
  const [sup, setSup] = useState("");
  const patch = (p: Partial<typeof st>) => s.update((x) => ({ ...x, settings: { ...x.settings, ...p } }));
  return <div>
    <SectionTitle title="Settings" sub="Credentials live in environment variables (.env) — never in the browser. This page controls demo-safe behaviour." action={<ModeTag live={!st.demoMode} />} />
    <div className="grid md:grid-cols-2 gap-4 max-w-5xl">
      <Card className="p-5 space-y-4"><h3 className="font-semibold">Integrations</h3>
        <div className="flex justify-between items-center"><span className="text-sm">LinkedIn session {st.linkedinConnected ? <Badge tone="green">Connected</Badge> : <Badge tone="red">Off</Badge>}</span><Btn variant="outline" onClick={() => s.setView("linkedin")}>Manage</Btn></div>
        <div className="flex justify-between items-center"><span className="text-sm">Gmail (SMTP/IMAP) {st.gmailConnected ? <Badge tone="green">Connected</Badge> : <Badge tone="red">Off</Badge>}<span className="block text-xs text-muted">Last sync {fmtDate(st.gmailLastSync)}</span></span><Btn variant="outline" onClick={() => patch({ gmailConnected: !st.gmailConnected })}>Toggle</Btn></div>
        <div><Label>AI provider (server-side keychain)</Label><Select value={st.aiProvider} onChange={(e) => patch({ aiProvider: e.target.value as typeof st.aiProvider })} className="w-full"><option>Demo (mock)</option><option>Gemini</option><option>Groq</option><option>OpenRouter</option></Select>
          <p className="text-xs text-muted mt-1">Order: Gemini → Groq → OpenRouter. Keys are read only on the server (/api/ai).</p></div>
        <div><Label>Sender email</Label><Input value={st.senderEmail} onChange={(e) => patch({ senderEmail: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={st.demoMode} onChange={(e) => patch({ demoMode: e.target.checked })} /> Demo mode (simulated LinkedIn / Gmail / AI)</label>
      </Card>
      <Card className="p-5 space-y-4"><h3 className="font-semibold">Outreach controls</h3>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Daily sending limit</Label><Input type="number" min={1} value={st.dailyLimit} onChange={(e) => patch({ dailyLimit: Math.max(1, Number(e.target.value) || 1) })} /></div>
          <div><Label>Follow-up interval (days)</Label><Input type="number" min={1} value={st.followupDays} onChange={(e) => patch({ followupDays: Math.max(1, Number(e.target.value) || 7) })} /></div>
        </div>
        <div><Label>Suppression list</Label><div className="flex flex-wrap gap-1.5 mb-2">{st.suppression.map((x) => <button key={x} title="Remove" onClick={() => patch({ suppression: st.suppression.filter((y) => y !== x) })} className="text-xs rounded-full border border-line px-2 py-1 text-muted hover:text-red-300 cursor-pointer font-mono">{x} ×</button>)}{st.suppression.length === 0 && <span className="text-xs text-muted">Empty</span>}</div>
          <div className="flex gap-2"><Input placeholder="email@domain.com" value={sup} onChange={(e) => setSup(e.target.value)} /><Btn variant="outline" onClick={() => { if (sup.includes("@")) { patch({ suppression: [...st.suppression, sup.trim().toLowerCase()] }); setSup(""); } else s.fail("Enter a valid email"); }}>Add</Btn></div></div>
        <div className="pt-1"><Btn variant="danger" onClick={() => { if (window.confirm("Reset all demo data? Candidates, posts, recruiters, outreach and settings will be restored to the seed.")) s.reset(); }}>Reset demo data</Btn><p className="text-xs text-muted mt-1.5">Restores seed candidates, posts, recruiters and outreach. Stored locally in your browser (localStorage).</p></div>
        <div className="text-xs text-muted flex gap-1.5"><CheckCircle2 size={14} className="text-accent shrink-0 mt-0.5" /> Workspace persisted locally · No passwords, cookies or API keys stored client-side.</div>
      </Card>
    </div>
  </div>;
}
export { rel, uid };
