"use client";
import { useMemo, useState } from "react";
import { Check, Filter, Mail, RefreshCw, Search, ShieldCheck, Upload, X } from "lucide-react";
import { useApp, fmtDate, rel } from "@/lib/store";
import { classify, download, isRelevant, parseCsv, toCsv, uid, US_STATES } from "@/lib/services";
import type { JobPost, RecruiterStatus } from "@/lib/types";
import { Badge, Btn, Card, Empty, Label, ModeTag, SectionTitle, Select, statusTone, td, th } from "./ui";

const KEYWORDS = ["Java Developer", "Java Developer C2C", "C2C", "Bench", "Sales", "W2", "Full-Time", "Hotlist"];

export function Discovery() {
  const s = useApp();
  const [keyword, setKeyword] = useState("Java Developer C2C");
  const [candidateId, setCandidateId] = useState(s.candidates[0]?.id ?? "");
  const [stateFilter, setStateFilter] = useState("All US");
  const [hours, setHours] = useState("24");
  const [runnable, setRunnable] = useState(false);
  const candidate = s.candidates.find((c) => c.id === candidateId);
  const rows = useMemo(() => s.posts.map((p) => ({ p, c: classify(p, candidate) })).filter(({ p }) => {
    const kw = keyword.toLowerCase();
    const kwOk = !kw || `${p.jobTitle} ${p.description} ${p.contractType}`.toLowerCase().includes(kw.split(" ").slice(0, 2).join(" ").toLowerCase()) || p.jobTitle.toLowerCase().includes(kw);
    const stOk = stateFilter === "All US" ? p.country === "United States" : p.state === stateFilter;
    const ageOk = hours === "all" || (Date.now() - +new Date(p.publishedAt)) / 3600_000 <= Number(hours);
    const qOk = !s.search || `${p.jobTitle} ${p.company} ${p.location} ${p.recruiterEmail}`.toLowerCase().includes(s.search.toLowerCase());
    return kwOk && stOk && ageOk && qOk;
  }).sort((a, b) => +new Date(b.p.publishedAt) - +new Date(a.p.publishedAt)), [s.posts, keyword, stateFilter, hours, candidate, s.search]);
  const run = () => { setRunnable(true); s.log("discover", `Discovery run — “${keyword}”, US, last ${hours === "all" ? "7 days" : hours + "h"} (simulated)`); s.setToast(`Discovery complete: ${rows.length} posts in window (simulated LinkedIn data)`); };
  const importPost = (p: JobPost) => {
    if (s.recruiters.some((r) => r.recruiter_email === p.recruiterEmail && r.post_url === p.postUrl)) { s.setToast("Already in recruiter database"); return; }
    const c = classify(p, candidate);
    s.update((st) => ({ ...st, recruiters: [{ id: uid(), postId: p.id, recruiter_name: p.recruiterName, recruiter_email: p.recruiterEmail, role: p.jobTitle, post_url: p.postUrl, job_description: p.description, email_sent_status: isRelevant(c) ? "Pending" : "Mismatched role", timestamp: p.discoveredAt, linkedinProfile: p.recruiterProfile, company: p.company, location: p.location, emailValid: true, matchedCandidate: candidate?.name ?? "", relevanceScore: c.score, reviewStatus: "Pending review" }, ...st.recruiters] }));
    s.log("extract", `Recruiter extracted — ${p.recruiterName} (${p.recruiterEmail})`); s.setToast("Recruiter added to database");
  };
  return <div>
    <SectionTitle eyebrow="Step 1 · Discover" title="Job Discovery" sub="Simulated LinkedIn search — connect LinkedIn for live authorized runs. US-only, last-24h by default." action={<ModeTag />} />
    <Card className="p-4 mb-4"><div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div><Label>Primary role / keyword</Label><Select value={keyword} onChange={(e) => setKeyword(e.target.value)} className="w-full">{KEYWORDS.map((k) => <option key={k}>{k}</option>)}</Select></div>
      <div><Label>Match against candidate</Label><Select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} className="w-full">{s.candidates.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.targetRoles[0]}</option>)}</Select></div>
      <div><Label>US state</Label><Select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="w-full"><option>All US</option>{US_STATES.map((x) => <option key={x}>{x}</option>)}</Select></div>
      <div><Label>Date range</Label><Select value={hours} onChange={(e) => setHours(e.target.value)} className="w-full"><option value="24">Last 24 hours</option><option value="72">Last 3 days</option><option value="168">Last 7 days</option><option value="all">All demo posts</option></Select></div>
      <div className="flex items-end"><Btn className="w-full justify-center" onClick={run}><Search size={15} /> Search posts</Btn></div>
    </div>
    <div className="flex flex-wrap gap-1.5 mt-3">{KEYWORDS.map((k) => <button key={k} onClick={() => setKeyword(k)} className={`text-xs rounded-full border px-2.5 py-1 cursor-pointer ${keyword === k ? "border-emerald-500/50 text-emerald-300 bg-emerald-500/10" : "border-line text-muted hover:text-fg"}`}>{k}</button>)}
      <span className="text-xs text-muted ml-2 self-center">Country fixed to United States · Sort: most recent first. Bench / Hotlist are exclusion-tested by the filtering rules, not positive criteria.</span></div></Card>
    {runnable && <p className="text-sm text-emerald-300 mb-3 flex items-center gap-1.5"><Check size={15} /> Simulated run finished — {rows.length} post(s) in window. Nothing was scraped live.</p>}
    <div className="grid lg:grid-cols-2 gap-4">
      {rows.map(({ p, c }) => <Card key={p.id} className="p-4">
        <div className="flex justify-between gap-2"><div><div className="font-semibold">{p.jobTitle}</div><div className="text-xs text-muted">{p.company} · {p.location} · {p.contractType} · {rel(p.publishedAt)}</div></div>
          <Badge tone={isRelevant(c) ? "green" : "red"}>{isRelevant(c) ? "Relevant" : "Filtered out"}</Badge></div>
        <p className="text-sm text-muted mt-2 line-clamp-3">{p.description}</p>
        <div className="flex flex-wrap gap-1 mt-2">{p.technologies.map((t) => <Badge key={t}>{t}</Badge>)}<Badge tone="teal">Match {c.score}%</Badge><Badge tone="slate">{c.category}</Badge></div>
        {c.reasons.length > 0 && <div className="mt-2 text-xs text-amber-200/90">{c.reasons.map((r) => <div key={r}>• {r}</div>)}</div>}
        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted">
          <span className="flex items-center gap-1"><Mail size={13} /> {p.recruiterEmail || "No email found"}</span>
          <a className="text-accent hover:underline" href={p.postUrl} target="_blank" rel="noreferrer">View post ↗</a><span>{p.source}</span>
          <span className="ml-auto flex gap-1.5">
            <Btn variant="outline" onClick={() => { s.setView("filtering"); }}><Filter size={13} /> Review</Btn>
            <Btn disabled={!isRelevant(c) || !p.recruiterEmail} onClick={() => importPost(p)}><Check size={13} /> Add recruiter</Btn></span>
        </div></Card>)}
      {rows.length === 0 && <Card className="p-4 lg:col-span-2"><Empty text="No posts match these filters. Widen the date range or clear the state filter." /></Card>}
    </div>
  </div>;
}

export function Filtering() {
  const s = useApp();
  const [candId, setCandId] = useState(s.candidates[0]?.id ?? "");
  const cand = s.candidates.find((c) => c.id === candId);
  const review = s.reviews;
  const rows = s.posts.map((p) => ({ p, c: classify(p, cand) }));
  return <div>
    <SectionTitle eyebrow="Step 2 · Filter" title="Lead Filtering" sub="Every discovered post is scored — nothing is claimed verified. Bench-marketing, non-US and role-mismatch posts are rejected with reasons. Manual review overrides persist and gate Campaigns." action={<Select aria-label="Candidate for scoring" value={candId} onChange={(e) => setCandId(e.target.value)}>{s.candidates.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>} />
    <Card className="overflow-x-auto"><table className="w-full min-w-[820px]"><thead><tr><th className={th}>Post</th><th className={th}>Location</th><th className={th}>Category</th><th className={th}>Match</th><th className={th}>Verdict / reason</th><th className={th}>Manual review</th></tr></thead>
      <tbody>{rows.map(({ p, c }) => { const key = p.id; const ok = review[key] ? review[key] === "Approved" : isRelevant(c); return <tr key={p.id}>
        <td className={td}><div className="font-medium">{p.jobTitle}</div><div className="text-xs text-muted">{p.recruiterName} · {p.recruiterEmail}</div></td>
        <td className={td}>{p.location}<div className="text-xs text-muted">{rel(p.publishedAt)} · {fmtDate(p.publishedAt)}</div></td>
        <td className={td}><Badge>{c.category}</Badge></td>
        <td className={td}><div className="flex items-center gap-2"><div className="w-16 h-1.5 rounded bg-surface2"><div className="h-full rounded bg-accent" style={{ width: `${c.score}%` }} /></div>{c.score}%</div></td>
        <td className={td}>{ok ? <Badge tone="green">Relevant</Badge> : <Badge tone="red">Rejected</Badge>}<div className="text-xs text-muted mt-1">{c.reasons.join(" · ") || "Passes US + role + bench rules"}</div></td>
        <td className={td}><Select aria-label={`Manual review for ${p.jobTitle}`} value={review[key] ?? ""} onChange={(e) => { const v = e.target.value; s.update((st) => ({ ...st, reviews: { ...st.reviews, [key]: v } })); if (v) s.setToast(`Manual review saved: ${v} — ${p.jobTitle}`); }}><option value="">Auto</option><option>Approved</option><option>Rejected</option></Select></td>
      </tr>; })}{rows.length === 0 && <tr><td colSpan={6}><Empty title="No posts yet" text="Run discovery first — scored posts will appear here for review." /></td></tr>}</tbody></table></Card>
    <p className="text-xs text-muted mt-3 flex gap-1.5"><ShieldCheck size={14} className="shrink-0 mt-0.5" /> Rules (from spec): reject non-US indicators (Pune, Noida, Hyderabad, Canada…), reject bench phrases (“on my bench”, “marketing my consultant”, “candidate available”), reject domain mismatch vs candidate target roles. Staleness &gt;24h is flagged.</p>
  </div>;
}

export function Recruiters() {
  const s = useApp();
  const [status, setStatus] = useState("All");
  const [showAll, setShowAll] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<"timestamp" | "relevanceScore">("timestamp");
  const q = s.search.toLowerCase();
  const rows = s.recruiters.filter((r) => (status === "All" || r.email_sent_status === status) && (!q || `${r.recruiter_name} ${r.recruiter_email} ${r.company} ${r.role}`.toLowerCase().includes(q)))
    .sort((a, b) => sortKey === "timestamp" ? +new Date(b.timestamp) - +new Date(a.timestamp) : b.relevanceScore - a.relevanceScore);
  const visible = showAll ? rows : rows.slice(0, 10);
  const exportCsv = () => download("recruiters.csv", toCsv(rows.map((r) => ({ recruiter_name: r.recruiter_name, recruiter_email: r.recruiter_email, role: r.role, post_url: r.post_url, job_description: r.job_description, email_sent_status: r.email_sent_status, timestamp: r.timestamp, company: r.company, location: r.location }))), "text/csv");
  const importCsv = (f: File | undefined) => {
    if (!f) return; f.text().then((t) => {
      const parsed = parseCsv(t); let added = 0;
      const allowed: RecruiterStatus[] = ["Pending", "Sent", "Failed", "Mismatched role", "Replied"];
      const recs = parsed.filter((r) => r.recruiter_email).map((r) => ({ id: uid(), postId: "", recruiter_name: r.recruiter_name || "Imported", recruiter_email: r.recruiter_email, role: r.role || "Java Developer", post_url: r.post_url || "", job_description: r.job_description || "", email_sent_status: (allowed.includes(r.email_sent_status as RecruiterStatus) ? r.email_sent_status : "Pending") as RecruiterStatus, timestamp: r.timestamp || new Date().toISOString(), linkedinProfile: "", company: r.company || "", location: r.location || "", emailValid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.recruiter_email), matchedCandidate: "", relevanceScore: 0, reviewStatus: "Pending review" as const }));
      s.update((st) => { const fresh = recs.filter((r) => !st.recruiters.some((x) => x.recruiter_email === r.recruiter_email && x.post_url === r.post_url)); added = fresh.length; return { ...st, recruiters: [...fresh, ...st.recruiters] }; });
      setTimeout(() => s.setToast(`CSV import: ${added} new recruiter(s), duplicates skipped`), 50);
    });
  };
  const dupCount = s.recruiters.length - new Set(s.recruiters.map((r) => r.recruiter_email + r.post_url)).size;
  return <div>
    <SectionTitle title="Recruiter Database" sub="Matches recruiters.csv schema. Duplicate = same recruiter_email + post_url."
      action={<div className="flex flex-wrap gap-2 items-center">
        <Select value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option>{["Pending", "Sent", "Failed", "Mismatched role", "Replied"].map((x) => <option key={x}>{x}</option>)}</Select>
        <Select value={sortKey} onChange={(e) => setSortKey(e.target.value as never)}><option value="timestamp">Newest</option><option value="relevanceScore">Relevance</option></Select>
        <Btn variant="outline" onClick={exportCsv}>Export CSV</Btn>
        <label className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm border border-line hover:bg-surface2 cursor-pointer"><Upload size={14} /> Import<input type="file" accept=".csv" className="hidden" onChange={(e) => importCsv(e.target.files?.[0])} /></label>
        {sel.size > 0 && <Btn variant="danger" onClick={() => { s.update((st) => ({ ...st, recruiters: st.recruiters.filter((r) => !sel.has(r.id)) })); setSel(new Set()); s.setToast("Selected recruiters deleted"); }}><X size={14} /> Delete ({sel.size})</Btn>}
      </div>} />
    {dupCount > 0 && <p className="text-sm text-amber-300 mb-2">{dupCount} duplicate record(s) detected.</p>}
    <Card className="overflow-x-auto"><table className="w-full min-w-[900px]"><thead><tr>
      <th className={th}><input type="checkbox" aria-label="Select all" onChange={(e) => setSel(e.target.checked ? new Set(visible.map((r) => r.id)) : new Set())} /></th>
      <th className={th}>Recruiter</th><th className={th}>Role</th><th className={th}>Location</th><th className={th}>Email</th><th className={th}>Score</th><th className={th}>Status</th><th className={th}>Review</th></tr></thead>
      <tbody>{visible.map((r) => <tr key={r.id}>
        <td className={td}><input type="checkbox" aria-label={`Select ${r.recruiter_name}`} checked={sel.has(r.id)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(r.id); else n.delete(r.id); setSel(n); }} /></td>
        <td className={td}><div className="font-medium">{r.recruiter_name}</div><div className="text-xs text-muted">{r.company}</div></td>
        <td className={td}>{r.role}</td><td className={td}>{r.location}</td>
        <td className={td}><span className="font-mono text-xs">{r.recruiter_email}</span> {r.emailValid ? <Badge tone="green">format ok</Badge> : <Badge tone="red">invalid</Badge>}</td>
        <td className={td}>{r.relevanceScore || "—"}</td>
        <td className={td}><Select value={r.email_sent_status} onChange={(e) => s.update((st) => ({ ...st, recruiters: st.recruiters.map((x) => x.id === r.id ? { ...x, email_sent_status: e.target.value as RecruiterStatus } : x) }))}>{["Pending", "Sent", "Failed", "Mismatched role", "Replied"].map((x) => <option key={x}>{x}</option>)}</Select></td>
        <td className={td}><Badge tone={statusTone(r.reviewStatus)}>{r.reviewStatus}</Badge></td></tr>)}
      {visible.length === 0 && <tr><td colSpan={8}><Empty text="No recruiters match. Use global search or add posts from Job Discovery." /></td></tr>}</tbody></table></Card>
    {rows.length > 10 && <Btn variant="ghost" className="mt-2" onClick={() => setShowAll(!showAll)}>{showAll ? "Show less" : `Show all ${rows.length}`}</Btn>}
    <p className="text-xs text-muted mt-2">{rows.length} record(s). Email “valid” means regex format only — not deliverability-verified in demo.</p>
  </div>;
}
export { RefreshCw };
