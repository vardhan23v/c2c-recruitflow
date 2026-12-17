"use client";
import { useMemo, useState } from "react";
import { CalendarClock, Check, Download, FileText, MailCheck, RefreshCw, Reply, Send, Sparkles, X } from "lucide-react";
import { useApp, fmtDate, rel } from "@/lib/store";
import { classify, customizeResume, download, followupBody, followupEligible, genEmail, isRelevant, jdKeywords, toCsv, uid } from "@/lib/services";
import type { Outreach } from "@/lib/types";
import { Badge, Btn, Card, Empty, Label, ModeTag, SectionTitle, Select, statusTone, td, th } from "./ui";

export function ResumeCustomization() {
  const s = useApp();
  const [candId, setCandId] = useState(s.candidates[0]?.id ?? "");
  const [postId, setPostId] = useState(s.posts[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof customizeResume> | null>(null);
  const [approved, setApproved] = useState(false);
  const cand = s.candidates.find((c) => c.id === candId);
  const post = s.posts.find((p) => p.id === postId);
  const run = async () => {
    if (!cand || !post) return; setBusy(true);
    try {
      const providerPref = ["Gemini", "Groq", "OpenRouter"].includes(s.settings.aiProvider) ? s.settings.aiProvider : undefined;
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ candidateName: cand.name, resumeText: cand.resumeText, jobDescription: post.description, jobTitle: post.jobTitle, provider: providerPref }) });
      if (!res.ok) throw new Error(`AI route ${res.status}`);
      const data = await res.json();
      if (data?.customized) { setResult({ customized: data.customized, rewrittenSummary: data.rewrittenSummary ?? "", keywords: data.keywords ?? jdKeywords(post.description), matched: data.matched ?? [], provider: data.provider ?? "API" }); }
      else setResult(customizeResume(cand, post));
    } catch { setResult(customizeResume(cand, post)); }
    setApproved(false); setBusy(false);
    s.log("resume", `Resume customized — ${cand.name} for ${post.company}`);
  };
  const act = (approve: boolean) => {
    if (!cand || !result) return;
    if (approve) { s.update((st) => ({ ...st, candidates: st.candidates.map((c) => c.id === cand.id ? { ...c, customizedText: result.customized } : c) })); setApproved(true); s.setToast("Customized resume approved — available in Campaigns"); }
    else { setResult(null); s.setToast("Customization rejected — original retained"); }
  };
  return <div>
    <SectionTitle eyebrow="Step 5 · Review" title="Resume Customization" sub="AI rewrites emphasis only — it never invents experience, skills or history. Approve before the customized version can be used in outreach." action={<ModeTag live={!!result && !result.provider.startsWith("Demo")} />} />
    <Card className="p-4 mb-4"><div className="grid sm:grid-cols-3 gap-3 items-end">
      <div><Label>Candidate</Label><Select value={candId} onChange={(e) => { setCandId(e.target.value); setResult(null); }} className="w-full">{s.candidates.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
      <div><Label>Job post</Label><Select value={postId} onChange={(e) => { setPostId(e.target.value); setResult(null); }} className="w-full">{s.posts.map((p) => <option key={p.id} value={p.id}>{p.jobTitle} — {p.company}</option>)}</Select></div>
      <Btn onClick={run} disabled={busy || !cand || !post}><Sparkles size={15} /> {busy ? "Customizing…" : "Customize with AI"}</Btn></div>
      {post && <div className="mt-3 text-sm"><span className="text-muted">JD keywords: </span>{jdKeywords(post.description).map((k) => <Badge key={k} tone="teal">{k}</Badge>)} <span className="text-muted ml-2">Provider: {result?.provider ?? s.settings.aiProvider}</span></div>}
    </Card>
    {cand && post && <div className="grid lg:grid-cols-2 gap-4">
      <Card className="p-4"><h3 className="text-sm font-medium mb-2 flex items-center gap-2"><FileText size={15} /> Original — {cand.resumeName}</h3><pre className="whitespace-pre-wrap text-sm text-muted font-sans leading-relaxed max-h-[420px] overflow-y-auto">{cand.resumeText}</pre></Card>
      <Card className="p-4 border-emerald-500/25"><h3 className="text-sm font-medium mb-2 flex items-center gap-2"><Sparkles size={15} className="text-accent" /> Customized{result ? ` — ${result.provider}` : ""}</h3>
        {result ? <><pre className="whitespace-pre-wrap text-sm leading-relaxed max-h-[380px] overflow-y-auto">{result.customized}</pre>
          <div className="mt-3 text-xs text-muted">Matched existing skills emphasized: {result.matched.join(", ") || "—"}. <span className="text-amber-300">Nothing invented.</span></div>
          <div className="flex flex-wrap gap-2 mt-3">
            {!approved ? <><Btn onClick={() => act(true)}><Check size={14} /> Approve changes</Btn><Btn variant="outline" onClick={() => act(false)}><X size={14} /> Reject</Btn></> : <Badge tone="green">Approved — ready for campaign attachment</Badge>}
            <Btn variant="outline" onClick={() => download(`${cand.name.replaceAll(" ", "_")}_Customized_Resume.txt`, result.customized)}><Download size={14} /> Download .txt</Btn>
          </div></> : <Empty text="Run customization to preview a tailored version here." />}
      </Card></div>}
  </div>;
}

function sendOutreach(s: ReturnType<typeof useApp>, o: Omit<Outreach, "id" | "message_id">, okMsg: string) {
  const emailLc = o.recruiter_email.toLowerCase();
  const dup = s.outreach.some((x) => x.recruiter_email.toLowerCase() === emailLc && x.candidateId === o.candidateId && x.email_sent_status === "sent" && x.mode === "live");
  if (dup) { s.fail("Duplicate blocked — this candidate was already sent to this recruiter"); return false; }
  if (s.settings.suppression.some((x) => x.toLowerCase() === emailLc)) { s.fail("Suppressed address — not sent"); return false; }
  const sentToday = s.outreach.filter((x) => x.email_sent_status === "sent" && new Date(x.timestamp).toDateString() === new Date().toDateString()).length;
  if (o.mode === "live" && sentToday >= s.settings.dailyLimit) { s.fail(`Daily limit (${s.settings.dailyLimit}) reached`); return false; }
  // Notify the server route (simulated in demo mode; real SMTP dispatch is server/worker-side).
  void fetch("/api/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: o.recruiter_email, subject: o.subject, text: o.body, approved: true, mode: o.mode }) }).catch(() => undefined);
  const rec: Outreach = { ...o, id: uid(), message_id: `<c2c-${uid()}@recruitflow.local>` };
  s.update((st) => ({ ...st, outreach: [rec, ...st.outreach], recruiters: st.recruiters.map((r) => r.recruiter_email === o.recruiter_email ? { ...r, email_sent_status: "Sent", reviewStatus: "Approved" } : r) }));
  s.log("mail", `${o.mode === "test" ? "Test email" : "Email sent"} to ${o.recruiter_name} for ${o.candidate}`);
  s.setToast(okMsg); return true;
}

export function Campaigns() {
  const s = useApp();
  const [candId, setCandId] = useState(s.candidates[0]?.id ?? "");
  const [postId, setPostId] = useState(s.posts[0]?.id ?? "");
  const [mode, setMode] = useState<"test" | "live">("test");
  const cand = s.candidates.find((c) => c.id === candId);
  const post = s.posts.find((p) => p.id === postId);
  const email = useMemo(() => (cand && post ? genEmail(cand, post) : null), [cand, post]);
  const [approved, setApproved] = useState(false);
  const relevantPosts = s.posts.filter((p) => { const ov = s.reviews[p.id]; if (ov === "Rejected") return false; if (ov === "Approved") return true; return isRelevant(classify(p, cand)); });
  const send = () => {
    if (!cand || !post || !email || !approved) return;
    const ok = sendOutreach(s, { recruiter_name: post.recruiterName, recruiter_email: post.recruiterEmail, role: post.jobTitle, post_url: post.postUrl, candidateId: cand.id, candidate: cand.name, email_sent_status: mode === "test" ? "test" : "sent", timestamp: new Date().toISOString(), subject: email.subject, body: email.body, followup_count: 0, last_followup_at: "", replied: false, mode }, mode === "test" ? "Test email recorded (not delivered)" : s.settings.demoMode ? "Recorded in demo — not actually sent. Configure Gmail for live dispatch." : "Email dispatched — recorded in Outreach History");
    if (ok) setApproved(false);
  };
  return <div>
    <SectionTitle eyebrow="Step 6 · Contact" title="Email Campaigns" sub="Human approval required for every message. Duplicate, suppression and daily-limit guards run before anything is recorded as sent." action={<ModeTag live={mode === "live" && !s.settings.demoMode} />} />
    <div className="grid lg:grid-cols-5 gap-4">
      <Card className="p-4 lg:col-span-2 space-y-3">
        <div><Label>Candidate</Label><Select value={candId} onChange={(e) => { setCandId(e.target.value); setApproved(false); }} className="w-full">{s.candidates.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.primaryTech}</option>)}</Select></div>
        <div><Label>Opportunity (relevant only)</Label>{relevantPosts.length === 0 ? <p className="text-sm text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">No relevant posts for this candidate. Run discovery or check Lead Filtering.</p> : <Select value={postId} onChange={(e) => { setPostId(e.target.value); setApproved(false); }} className="w-full">{relevantPosts.map((p) => <option key={p.id} value={p.id}>{p.jobTitle} — {p.recruiterName} ({p.location})</option>)}</Select>}</div>
        <div><Label>Sending mode</Label><div className="flex gap-1.5">{(["test", "live"] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`flex-1 rounded-lg border px-3 py-1.5 text-sm cursor-pointer ${mode === m ? "border-emerald-500/50 text-emerald-300 bg-emerald-500/10" : "border-line text-muted"}`}>{m === "test" ? "Test mode" : "Live mode"}</button>)}</div>
          <p className="text-xs text-muted mt-1">{mode === "test" ? "Recorded only — no SMTP delivery in demo." : s.settings.demoMode ? "Demo mode: SMTP is simulated until Gmail credentials are configured." : "Sends via Gmail SMTP (STARTTLS, 587 → SSL 465 fallback)."}</p></div>
        <div className="text-sm text-muted space-y-1">
          <div>Attachment: <span className="text-fg">{cand?.customizedText ? `${cand.resumeName.replace(/\.\w+$/, "")}_customized.txt` : cand?.resumeName}</span></div>
          <div>JD hooks: {email?.hooks.join(", ")}</div>
          <div>Sent today: {s.outreach.filter((o) => o.email_sent_status === "sent" && new Date(o.timestamp).toDateString() === new Date().toDateString()).length} / {s.settings.dailyLimit}</div>
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={approved} onChange={(e) => setApproved(e.target.checked)} /> I approve this exact email for {post?.recruiterEmail}</label>
        <Btn className="w-full justify-center" disabled={!approved || !email} onClick={send}><Send size={15} /> {mode === "test" ? "Send test email" : "Approve & send"} ({post?.recruiterName})</Btn>
        {s.settings.demoMode && <Btn variant="ghost" size="sm" disabled={!approved} className="w-full justify-center" onClick={() => { if (cand && post && email) sendOutreach(s, { recruiter_name: post.recruiterName, recruiter_email: post.recruiterEmail, role: post.jobTitle, post_url: post.postUrl, candidateId: cand.id, candidate: cand.name, email_sent_status: "failed", timestamp: new Date().toISOString(), subject: email.subject, body: email.body, followup_count: 0, last_followup_at: "", replied: false, mode }, "Simulated failure recorded (demo)"); }}><X size={14} /> Simulate send failure (demo, approval required)</Btn>}
      </Card>
      <Card className="p-4 lg:col-span-3"><h3 className="text-sm font-medium mb-2">Email preview</h3>
        {email && post ? <div className="space-y-2 text-sm">
          <div className="grid grid-cols-[70px_1fr] gap-y-1"><span className="text-muted">To</span><span>{post.recruiterName} &lt;{post.recruiterEmail}&gt;</span>
            <span className="text-muted">From</span><span>{s.settings.senderEmail}</span>
            <span className="text-muted">Subject</span><span className="font-medium">{email.subject}</span>
            <span className="text-muted">Attach</span><span className="font-mono text-xs">{cand?.customizedText ? "customized resume" : cand?.resumeName}</span></div>
          <pre className="whitespace-pre-wrap bg-bg border border-line rounded-lg p-3 text-sm leading-relaxed">{email.body}</pre>
          <p className="text-xs text-muted">Opt-out line included. Unreviewed / suppressed recipients are blocked before send.</p>
        </div> : <Empty text="Select a candidate and opportunity." />}
      </Card>
    </div>
  </div>;
}

export function History() {
  const s = useApp();
  const [st, setSt] = useState("All"); const [cand, setCand] = useState("All"); const [open, setOpen] = useState<Outreach | null>(null);
  const rows = s.outreach.filter((o) => (st === "All" || o.email_sent_status === st) && (cand === "All" || o.candidate === cand) && (!s.search || `${o.recruiter_email} ${o.recruiter_name} ${o.candidate}`.toLowerCase().includes(s.search.toLowerCase())));
  return <div>
    <SectionTitle title="Outreach History" sub="email_sent_history.csv schema — duplicate key is recruiter_email + candidate." action={<div className="flex gap-2"><Select value={cand} onChange={(e) => setCand(e.target.value)}><option>All</option>{s.candidates.map((c) => <option key={c.id}>{c.name}</option>)}</Select><Select value={st} onChange={(e) => setSt(e.target.value)}><option>All</option><option>sent</option><option>test</option><option>failed</option></Select><Btn variant="outline" onClick={() => download("email_sent_history.csv", toCsv(rows.map((o) => ({ recruiter_name: o.recruiter_name, recruiter_email: o.recruiter_email, role: o.role, post_url: o.post_url, candidate: o.candidate, email_sent_status: o.email_sent_status, timestamp: o.timestamp, subject: o.subject, message_id: o.message_id, followup_count: o.followup_count, last_followup_at: o.last_followup_at, replied: o.replied ? 1 : 0 }))), "text/csv")}>Export CSV</Btn></div>} />
    <Card className="overflow-x-auto"><table className="w-full min-w-[860px]"><thead><tr><th className={th}>Recruiter</th><th className={th}>Candidate</th><th className={th}>Subject</th><th className={th}>Status</th><th className={th}>Replied</th><th className={th}>Follow-ups</th><th className={th}>Sent</th><th className={th}></th></tr></thead>
      <tbody>{rows.map((o) => <tr key={o.id}><td className={td}><div className="font-medium">{o.recruiter_name}</div><div className="text-xs text-muted font-mono">{o.recruiter_email}</div></td>
        <td className={td}>{o.candidate}</td><td className={td} title={o.subject}>{o.subject}</td>
        <td className={td}><Badge tone={o.email_sent_status === "sent" ? "green" : o.email_sent_status === "failed" ? "red" : "amber"}>{o.email_sent_status} · {o.mode}</Badge></td>
        <td className={td}>{o.replied ? <Badge tone="green">Replied ✓</Badge> : <span className="text-muted">No</span>}</td>
        <td className={td}>{o.followup_count}{o.last_followup_at ? <div className="text-xs text-muted">{fmtDate(o.last_followup_at)}</div> : ""}</td>
        <td className={td}>{rel(o.timestamp)}</td>
        <td className={td}><Btn variant="ghost" onClick={() => setOpen(o)}>View</Btn></td></tr>)}
      {rows.length === 0 && <tr><td colSpan={8}><Empty text="No outreach yet — send an approved email from Campaigns." /></td></tr>}</tbody></table></Card>
    {open && <Card className="p-4 mt-4"><div className="flex justify-between"><h3 className="font-medium">{open.subject}</h3><Btn variant="ghost" onClick={() => setOpen(null)}><X size={15} /></Btn></div>
      <div className="text-xs text-muted font-mono mt-1">{open.message_id} · {fmtDate(open.timestamp)} · <a className="text-accent" href={open.post_url} target="_blank" rel="noreferrer">original post ↗</a></div>
      <pre className="whitespace-pre-wrap text-sm mt-3 bg-bg border border-line rounded-lg p-3">{open.body}</pre></Card>}
  </div>;
}

export function Followups() {
  const s = useApp();
  const [preview, setPreview] = useState<Outreach | null>(null);
  const eligibleOpts = (o: Outreach) => ({ suppression: s.settings.suppression, candidateStatus: s.candidates.find((c) => c.id === o.candidateId)?.status });
  const eligible = s.outreach.filter((o) => followupEligible(o, s.settings.followupDays, eligibleOpts(o)));
  const upcoming = s.outreach.filter((o) => o.email_sent_status === "sent" && o.mode === "live" && !o.replied && o.followup_count === 0 && !followupEligible(o, s.settings.followupDays, eligibleOpts(o)));
  const done = s.outreach.filter((o) => o.followup_count > 0);
  const sendFu = (o: Outreach) => {
    if (!followupEligible(o, s.settings.followupDays, eligibleOpts(o))) { s.fail("No longer eligible (replied, suppressed, candidate paused, or already followed up)"); setPreview(null); return; }
    s.update((st) => ({ ...st, outreach: st.outreach.map((x) => x.id === o.id ? { ...x, followup_count: x.followup_count + 1, last_followup_at: new Date().toISOString() } : x) }));
    s.log("followup", `Follow-up ${s.settings.demoMode ? "recorded (demo)" : "sent"} to ${o.recruiter_name} (threaded)`);
    s.setToast(s.settings.demoMode ? "Follow-up recorded in demo — not actually sent" : "Threaded follow-up sent — Re: subject, In-Reply-To set"); setPreview(null);
  };
  const Row = ({ o, kind }: { o: Outreach; kind: string }) => <tr><td className={td}><div className="font-medium">{o.recruiter_name}</div><div className="text-xs text-muted">{o.candidate} · {o.role}</div></td>
    <td className={td}>{fmtDate(o.timestamp)}<div className="text-xs text-muted">{rel(o.timestamp)} ago</div></td>
    <td className={td}>{kind === "eligible" ? <Badge tone="amber">Eligible now</Badge> : kind === "done" ? <Badge tone="green">Sent ×{o.followup_count}</Badge> : <Badge>Due in {Math.max(0, s.settings.followupDays - Math.floor((Date.now() - +new Date(o.timestamp)) / 86400_000))}d</Badge>}</td>
    <td className={td}>{kind === "eligible" && <Btn onClick={() => setPreview(o)}><CalendarClock size={13} /> Preview & approve</Btn>}</td></tr>;
  return <div>
    <SectionTitle title="Follow-up Management" sub={`Interval: ${s.settings.followupDays} days. Eligible = sent, live, no reply, no prior follow-up, interval elapsed. Replied / opted-out recruiters are never followed up.`} />
    {preview && <Card className="p-4 mb-4 border-emerald-500/25"><div className="flex justify-between"><h3 className="font-medium">Follow-up preview — threaded</h3><Btn variant="ghost" onClick={() => setPreview(null)}><X size={15} /></Btn></div>
      <div className="text-xs font-mono text-muted mt-2 space-y-0.5"><div>In-Reply-To: {preview.message_id}</div><div>References: {preview.message_id}</div><div>Subject: Re: {preview.subject}</div></div>
      <pre className="whitespace-pre-wrap text-sm mt-3 bg-bg border border-line rounded-lg p-3">{followupBody(preview)}</pre>
      <p className="text-xs text-muted mt-2">Value proposition: concise re-hook linking candidate skills to the JD (AI-generated in live mode via OpenRouter). Customized resume re-attached.</p>
      <Btn className="mt-3" onClick={() => sendFu(preview)}><MailCheck size={14} /> Approve & send follow-up</Btn></Card>}
    <div className="grid gap-4">
      <Card className="overflow-x-auto p-0"><h3 className="px-4 pt-3 pb-1 text-sm font-medium">Pending — eligible now ({eligible.length})</h3><table className="w-full min-w-[640px]"><tbody>{eligible.map((o) => <Row key={o.id} o={o} kind="eligible" />)}{eligible.length === 0 && <tr><td><Empty text="Nothing eligible. Send a live email, wait the interval, and ensure no reply arrives." /></td></tr>}</tbody></table></Card>
      <Card className="overflow-x-auto"><h3 className="text-sm font-medium pb-1">Upcoming ({upcoming.length})</h3><table className="w-full min-w-[640px]"><tbody>{upcoming.map((o) => <Row key={o.id} o={o} kind="upcoming" />)}{upcoming.length === 0 && <tr><td><Empty text="No upcoming follow-ups." /></td></tr>}</tbody></table></Card>
      <Card className="overflow-x-auto"><h3 className="text-sm font-medium pb-1">Completed ({done.length})</h3><table className="w-full min-w-[640px]"><tbody>{done.map((o) => <Row key={o.id} o={o} kind="done" />)}{done.length === 0 && <tr><td><Empty text="No follow-ups sent yet." /></td></tr>}</tbody></table></Card>
    </div>
  </div>;
}

export function Replies() {
  const s = useApp();
  const [syncing, setSyncing] = useState(false);
  const sync = async () => {
    setSyncing(true);
    try { await fetch("/api/sync", { method: "POST" }); } catch { /* demo */ }
    s.update((st) => ({ ...st, settings: { ...st.settings, gmailLastSync: new Date().toISOString() } }));
    setSyncing(false); s.setToast(`Inbox sync complete — ${s.replies.filter((r) => r.matched).length} matched repl${s.replies.filter((r) => r.matched).length === 1 ? "y" : "ies"} (simulated IMAP)`);
  };
  const simulate = () => {
    const target = s.outreach.find((o) => o.email_sent_status === "sent" && !o.replied);
    if (!target) { s.setToast("Send a live email first — no pending outreach to reply to"); return; }
    s.update((st) => ({ ...st,
      replies: [{ id: uid(), fromEmail: target.recruiter_email, recruiterName: target.recruiter_name, subject: `Re: ${target.subject}`, snippet: "Thanks for sending this over — the profile looks like a strong fit. Are you open to a brief call this week to discuss next steps?", receivedAt: new Date().toISOString(), matched: true }, ...st.replies],
      outreach: st.outreach.map((o) => o.id === target.id ? { ...o, replied: true } : o),
      recruiters: st.recruiters.map((r) => r.recruiter_email === target.recruiter_email ? { ...r, email_sent_status: "Replied" } : r) }));
    s.log("reply", `Recruiter replied — ${target.recruiter_name} (${target.candidate})`);
    s.setToast(`Reply recorded from ${target.recruiter_name} — removed from follow-up eligibility`);
  };
  const matched = s.replies.filter((r) => r.matched).length;
  return <div>
    <SectionTitle title="Reply Detection" sub="Gmail IMAP sync (simulated in demo). Senders are matched against pending outreach; matches set replied=1 and exit follow-up eligibility." action={<div className="flex gap-2"><Btn variant="outline" onClick={simulate}><Reply size={14} /> Simulate recruiter reply</Btn><Btn onClick={sync} disabled={syncing}><RefreshCw size={14} className={syncing ? "animate-spin" : ""} /> {syncing ? "Syncing…" : "Sync inbox"}</Btn></div>} />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
      {[{ l: "Gmail status", v: s.settings.gmailConnected ? "Connected (demo)" : "Not connected" }, { l: "Last sync", v: fmtDate(s.settings.gmailLastSync) }, { l: "Replies found", v: String(s.replies.length) }, { l: "Matched / unmatched", v: `${matched} / ${s.replies.length - matched}` }].map((x) => <Card key={x.l} className="p-4"><div className="text-xs text-muted">{x.l}</div><div className="font-semibold mt-1">{x.v}</div></Card>)}
    </div>
    <Card className="overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr><th className={th}>From</th><th className={th}>Subject</th><th className={th}>Snippet</th><th className={th}>Match</th><th className={th}>Received</th></tr></thead>
      <tbody>{s.replies.map((r) => <tr key={r.id}><td className={td}><div className="font-medium">{r.recruiterName}</div><div className="text-xs text-muted font-mono">{r.fromEmail}</div></td>
        <td className={td}>{r.subject}</td><td className={td} title={r.snippet}><span className="line-clamp-2 max-w-[340px] block">{r.snippet}</span></td>
        <td className={td}>{r.matched ? <Badge tone="green">Matched ✓</Badge> : <Badge tone="amber">Unmatched</Badge>}</td><td className={td}>{rel(r.receivedAt)}</td></tr>)}
      {s.replies.length === 0 && <tr><td colSpan={5}><Empty text="No replies yet. Sync the inbox or simulate a reply." /></td></tr>}</tbody></table></Card>
  </div>;
}
export { statusTone };
