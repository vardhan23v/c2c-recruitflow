"use client";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Briefcase, CalendarClock, CheckCircle2, Download, FileText, Mail, MailCheck, MapPin, Pencil, Plus, Radar, Reply, ShieldCheck, Trash2, Upload, UserPlus, Users } from "lucide-react";
import { useApp, fmtDate, rel } from "@/lib/store";
import { classify, isRelevant, uid } from "@/lib/services";
import type { Candidate } from "@/lib/types";
import { AreaTrend, Bars, Donut } from "./Charts";
import { Badge, Btn, Card, Empty, Input, Label, Modal, SectionTitle, Select, statusTone } from "./ui";

const countBy = (arr: string[]) => { const m = new Map<string, number>(); arr.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1)); return [...m].map(([label, value]) => ({ label, value })); };

export function Overview() {
  const s = useApp();
  const relevant = s.posts.filter((p) => isRelevant(classify(p, s.candidates[0])));
  const us = s.posts.filter((p) => p.country === "United States");
  const emails = s.recruiters.filter((r) => r.recruiter_email && r.emailValid);
  const replies = s.outreach.filter((o) => o.replied).length;
  const pendingFu = s.outreach.filter((o) => o.email_sent_status === "sent" && !o.replied && o.followup_count === 0).length;
  const kpis = [
    { label: "Total Candidates", value: s.candidates.length, icon: Users },
    { label: "Posts Discovered", value: s.posts.length, icon: Radar },
    { label: "Relevant Opportunities", value: relevant.length, icon: CheckCircle2 },
    { label: "US-Based Opportunities", value: us.length, icon: MapPin },
    { label: "Recruiter Emails Extracted", value: s.recruiters.length, icon: Mail },
    { label: "Verified Email Addresses", value: emails.length, icon: ShieldCheck },
    { label: "Emails Sent", value: s.outreach.filter((o) => o.email_sent_status === "sent").length, icon: MailCheck },
    { label: "Recruiter Replies", value: replies, icon: Reply },
    { label: "Pending Follow-ups", value: pendingFu, icon: CalendarClock },
  ];
  const trend = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.now() - (6 - i) * 86400_000);
    const same = (iso: string) => new Date(iso).toDateString() === day.toDateString();
    return { label: day.toLocaleDateString(undefined, { weekday: "short" }), Discovered: s.posts.filter((p) => same(p.discoveredAt)).length + (i === 6 ? s.posts.filter((p) => +new Date(p.discoveredAt) > day.getTime()).length : 0), Sent: s.outreach.filter((o) => same(o.timestamp)).length };
  }), [s.posts, s.outreach]);
  const tech = countBy(s.posts.flatMap((p) => p.technologies)).slice(0, 7);
  const states = countBy(s.posts.map((p) => p.state || p.country)).slice(0, 7);
  const pipe = countBy(s.candidates.map((c) => c.status));
  const icons: Record<string, React.ReactNode> = { discover: <Radar size={14} />, extract: <Mail size={14} />, match: <Briefcase size={14} />, resume: <FileText size={14} />, mail: <MailCheck size={14} />, reply: <Reply size={14} />, followup: <CalendarClock size={14} /> };
  return <div>
    <SectionTitle title="Overview" sub="US C2C pipeline at a glance — demo data, clearly labelled. Last-24h discovery window." action={<Btn onClick={() => { s.setView("discovery"); }}><Radar size={15} /> Run discovery</Btn>} />
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {kpis.map((k) => <Card key={k.label} className="p-4"><div className="flex justify-between text-muted"><span className="text-xs">{k.label}</span><k.icon size={16} className="text-accent" /></div><div className="text-2xl font-semibold mt-1.5">{k.value}</div></Card>)}
      <Card className="p-4 border-emerald-500/25"><div className="text-xs text-muted">Email response rate</div><div className="text-2xl font-semibold mt-1.5 text-emerald-300">{s.outreach.length ? Math.round((replies / Math.max(1, s.outreach.filter((o) => o.email_sent_status === "sent").length)) * 100) : 0}%</div><div className="text-xs text-muted mt-1">replies / sent</div></Card>
    </div>
    <div className="grid lg:grid-cols-3 gap-4 mt-4">
      <Card className="p-4 lg:col-span-2"><h3 className="text-sm font-medium mb-2">Opportunities discovered over time</h3><AreaTrend data={trend} k1="Discovered" k2="Sent" /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Candidate pipeline</h3><Donut data={pipe} /><div className="flex gap-2 justify-center">{pipe.map((p) => <Badge key={p.label} tone={statusTone(p.label)}>{p.label}: {p.value}</Badge>)}</div></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Jobs by technology</h3><Bars data={tech} /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Jobs by US state</h3><Bars data={states} color="#2dd4bf" /></Card>
      <Card className="p-4"><h3 className="text-sm font-medium mb-2">Recent activity</h3><ul className="space-y-3 mt-1">{s.activity.slice(0, 8).map((a) => <li key={a.id} className="flex gap-2.5 text-sm"><span className="mt-0.5 text-accent shrink-0">{icons[a.kind] ?? <CheckCircle2 size={14} />}</span><span className="flex-1">{a.text}<span className="block text-xs text-muted">{rel(a.at)}</span></span></li>)}</ul></Card>
    </div>
  </div>;
}

const candSchema = z.object({
  name: z.string().min(2, "Name required"), email: z.string().email("Valid email required"),
  phone: z.string().min(7), linkedin: z.string().url().or(z.literal("")), location: z.string().min(2),
  relocation: z.string(), workAuth: z.string(), availability: z.string(), experience: z.string(),
  primaryTech: z.string().min(1), secondaryTech: z.string(), targetRoles: z.string(), status: z.enum(["Active", "Paused", "Placed"]),
});
type CandForm = z.infer<typeof candSchema>;

export function Candidates() {
  const s = useApp();
  const [edit, setEdit] = useState<Candidate | null | "new">(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CandForm>({ resolver: zodResolver(candSchema) });
  const open = (c: Candidate | "new") => { setEdit(c); reset(c === "new" ? { name: "", email: "", phone: "", linkedin: "", location: "", relocation: "Yes", workAuth: "H1B", availability: "Immediate", experience: "3+ Years", primaryTech: "Java", secondaryTech: "Spring Boot", targetRoles: "Java Developer", status: "Active" } : { ...c, secondaryTech: c.secondaryTech.join(", "), targetRoles: c.targetRoles.join(", ") }); };
  const submit = (v: CandForm) => {
    const base: Candidate = { ...(edit === "new" ? { resumeName: "Resume.docx", resumeText: `${v.name} — ${v.experience} ${v.primaryTech} developer.\n\nTECHNICAL SKILLS\n${v.secondaryTech}\n\nPROJECT EXPERIENCE\n• Delivered ${v.primaryTech} projects aligned to target roles.` } : edit!), ...v, id: edit === "new" ? uid() : edit!.id, linkedin: v.linkedin || (edit !== "new" ? edit!.linkedin : ""), secondaryTech: v.secondaryTech.split(",").map((x) => x.trim()).filter(Boolean), targetRoles: v.targetRoles.split(",").map((x) => x.trim()).filter(Boolean) };
    s.update((st) => ({ ...st, candidates: edit === "new" ? [base, ...st.candidates] : st.candidates.map((c) => c.id === base.id ? base : c) }));
    s.setToast(edit === "new" ? "Candidate added" : "Candidate updated"); s.log("match", `${edit === "new" ? "Candidate added" : "Candidate updated"} — ${base.name}`); setEdit(null);
  };
  const onFile = (c: Candidate, f: File | undefined) => {
    if (!f) return;
    if (!/\.(pdf|docx|txt|md)$/i.test(f.name)) { s.fail("Only PDF / DOCX / TXT resumes accepted"); return; }
    if (f.size > 5 * 1024 * 1024) { s.fail("Resume exceeds 5 MB limit"); return; }
    const reader = new FileReader();
    reader.onerror = () => s.fail("Could not read that file — try again");
    reader.onload = () => { const text = /\.(txt|md)$/i.test(f.name) && typeof reader.result === "string" ? reader.result : c.resumeText; s.update((st) => ({ ...st, candidates: st.candidates.map((x) => x.id === c.id ? { ...x, resumeName: f.name, resumeText: text, customizedText: undefined } : x) })); s.setToast(/\.(txt|md)$/i.test(f.name) ? `Resume attached: ${f.name}` : `File recorded: ${f.name} (PDF/DOCX text extraction happens in the live pipeline — previous text kept)`); };
    reader.readAsText(f);
  };
  return <div>
    <SectionTitle eyebrow="Pipeline input" title="Candidates" sub={`${s.candidates.length} registered client candidates. Each keeps one resume plus the latest approved customization.`} action={<Btn onClick={() => open("new")}><Plus size={15} /> Add candidate</Btn>} />
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      {s.candidates.filter((c) => !s.search || `${c.name} ${c.email} ${c.primaryTech} ${c.location}`.toLowerCase().includes(s.search.toLowerCase())).length === 0 && <Card className="md:col-span-2 xl:col-span-3"><Empty title="No candidates match" text={s.search ? "Clear the top search to see all candidates." : "Add your first candidate to start matching."} action={!s.search && <Btn onClick={() => open("new")}><Plus size={14} /> Add candidate</Btn>} /></Card>}
      {s.candidates.filter((c) => !s.search || `${c.name} ${c.email} ${c.primaryTech} ${c.location}`.toLowerCase().includes(s.search.toLowerCase())).map((c) => {
        const hist = s.outreach.filter((o) => o.candidateId === c.id);
        return <Card key={c.id} className="p-4">
          <div className="flex justify-between"><div><div className="font-semibold">{c.name}</div><div className="text-xs text-muted">{c.email} · {c.location}</div></div><Badge tone={statusTone(c.status)}>{c.status}</Badge></div>
          <div className="mt-3 space-y-1 text-sm text-muted">
            <div><span className="text-fg/80">{c.experience}</span> · {c.primaryTech} · {c.workAuth}</div>
            <div className="flex flex-wrap gap-1">{c.secondaryTech.slice(0, 5).map((t) => <Badge key={t}>{t}</Badge>)}</div>
            <div>Targets: {c.targetRoles.join(", ")}</div><div>Availability: {c.availability} · Relocate: {c.relocation}</div>
            <div className="truncate">Resume: <span className="font-mono text-xs">{c.resumeName}</span></div>
            <div>Outreach: {hist.length} · Replies: {hist.filter((o) => o.replied).length}</div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            <Btn variant="outline" onClick={() => open(c)}><Pencil size={13} /> Edit</Btn>
            <Btn variant="outline" onClick={() => { const b = new Blob([c.customizedText ?? c.resumeText], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = c.resumeName.replace(/\.\w+$/, "") + (c.customizedText ? "_customized.txt" : ".txt"); a.click(); }}><Download size={13} /> Resume</Btn>
            <label className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm border border-line hover:bg-surface2 cursor-pointer"><Upload size={13} /> Replace<input type="file" accept=".pdf,.docx,.txt,.md" className="hidden" onChange={(e) => onFile(c, e.target.files?.[0])} /></label>
            <Btn variant="danger" aria-label={`Delete ${c.name}`} onClick={() => { if (window.confirm(`Delete ${c.name}? Their outreach history will remain but references will break.`)) { s.update((st) => ({ ...st, candidates: st.candidates.filter((x) => x.id !== c.id) })); s.setToast(`Removed ${c.name}`); } }}><Trash2 size={13} /></Btn>
          </div>
          {c.linkedin.startsWith("http") && <a className="text-xs text-accent hover:underline block mt-2" href={c.linkedin} target="_blank" rel="noreferrer">LinkedIn profile ↗</a>}
        </Card>;
      })}
    </div>
    <Modal open={edit !== null} onClose={() => setEdit(null)} title={edit === "new" ? "Add candidate" : `Edit ${edit?.name ?? ""}`}>
      <form onSubmit={handleSubmit(submit)} className="grid sm:grid-cols-2 gap-3">
        {([["name", "Full name"], ["email", "Email"], ["phone", "Phone"], ["linkedin", "LinkedIn URL"], ["location", "Location"], ["experience", "Experience"], ["primaryTech", "Primary technology"], ["workAuth", "Work authorization"], ["availability", "Availability"]] as const).map(([k, label]) => (
          <div key={k}><Label>{label}</Label><Input {...register(k)} />{errors[k] && <p className="text-xs text-red-300 mt-1">{errors[k]?.message}</p>}</div>))}
        <div><Label>Relocation</Label><Select {...register("relocation")} className="w-full"><option>Yes</option><option>No</option><option>Remote only</option></Select></div>
        <div><Label>Status</Label><Select {...register("status")} className="w-full"><option>Active</option><option>Paused</option><option>Placed</option></Select></div>
        <div><Label>Secondary technologies (comma separated)</Label><Input {...register("secondaryTech")} /></div>
        <div><Label>Target roles (comma separated)</Label><Input {...register("targetRoles")} /></div>
        <div className="sm:col-span-2 flex justify-end gap-2 mt-1"><Btn type="button" variant="ghost" onClick={() => setEdit(null)}>Cancel</Btn><Btn type="submit"><UserPlus size={15} /> Save candidate</Btn></div>
      </form>
    </Modal>
  </div>;
}
export { fmtDate };
