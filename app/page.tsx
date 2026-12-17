"use client";
import { useState } from "react";
import { BarChart3, Bell, Building2, CalendarClock, CheckCircle2, ChevronDown, Filter, LayoutDashboard, Linkedin, Mail, MailCheck, Radar, Reply, Search, Settings as SettingsIcon, Sparkles, Users, Zap } from "lucide-react";
import { StoreProvider, useApp } from "@/lib/store";
import type { View } from "@/lib/types";
import { Analytics, LinkedInAuth, SettingsView } from "@/components/views-insights";
import { Candidates, Overview } from "@/components/views-core";
import { Discovery, Filtering, Recruiters } from "@/components/views-discovery";
import { Campaigns, Followups, History, Replies, ResumeCustomization } from "@/components/views-pipeline";

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "candidates", label: "Candidates", icon: Users },
  { id: "linkedin", label: "LinkedIn Authentication", icon: Linkedin },
  { id: "discovery", label: "Job Discovery", icon: Radar },
  { id: "recruiters", label: "Recruiter Database", icon: Building2 },
  { id: "filtering", label: "Lead Filtering", icon: Filter },
  { id: "resume", label: "Resume Customization", icon: Sparkles },
  { id: "campaigns", label: "Email Campaigns", icon: Mail },
  { id: "history", label: "Outreach History", icon: MailCheck },
  { id: "followups", label: "Follow-up Management", icon: CalendarClock },
  { id: "replies", label: "Reply Detection", icon: Reply },
  { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];
const VIEWS: Record<View, React.ComponentType> = {
  overview: Overview, candidates: Candidates, linkedin: LinkedInAuth, discovery: Discovery,
  recruiters: Recruiters, filtering: Filtering, resume: ResumeCustomization, campaigns: Campaigns,
  history: History, followups: Followups, replies: Replies, analytics: Analytics, settings: SettingsView,
};

function Shell() {
  const s = useApp();
  const [mobileNav, setMobileNav] = useState(false);
  const [notif, setNotif] = useState(false);
  const pendingFu = s.outreach.filter((o) => o.email_sent_status === "sent" && !o.replied && o.followup_count === 0).length;
  const View = VIEWS[s.view];
  const nav = <nav className="space-y-0.5">{NAV.map((n) => {
    const badge = n.id === "followups" && pendingFu > 0 ? pendingFu : n.id === "replies" ? s.replies.length : null;
    return <button key={n.id} onClick={() => { s.setView(n.id); setMobileNav(false); }} className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left cursor-pointer transition ${s.view === n.id ? "bg-emerald-500/12 text-emerald-200 font-medium" : "text-muted hover:text-fg hover:bg-surface2"}`}>
      <n.icon size={17} className="shrink-0" /><span className="flex-1 truncate">{n.label}</span>
      {badge != null && badge > 0 && <span className="text-[11px] bg-emerald-500 text-black font-semibold rounded-full px-1.5 py-0.5">{badge}</span>}
    </button>;
  })}</nav>;
  return <div className="min-h-screen flex">
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-line bg-surface/60 sticky top-0 h-screen p-4">
      <div className="flex items-center gap-2.5 px-1 pb-4 border-b border-line mb-4">
        <span className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center text-black"><Zap size={19} /></span>
        <div><div className="font-semibold leading-tight">C2C RecruitFlow</div><div className="text-[11px] text-muted">Recruitment automation</div></div>
      </div>
      {nav}
      <div className="mt-auto pt-4 border-t border-line text-xs text-muted space-y-1.5">
        <div className="flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${s.settings.demoMode ? "bg-amber-400" : "bg-emerald-400"}`} /> Automation: {s.settings.demoMode ? "Demo mode" : "Live"}</div>
        <div>LinkedIn {s.settings.linkedinConnected ? "connected" : "offline"} · Gmail {s.settings.gmailConnected ? "connected" : "offline"}</div>
      </div>
    </aside>

    <div className="flex-1 min-w-0">
      <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur border-b border-line">
        <div className="flex items-center gap-2 px-4 py-3 max-w-[1400px] mx-auto">
          <button className="lg:hidden text-muted px-1 cursor-pointer" aria-label="Menu" onClick={() => setMobileNav(!mobileNav)}>☰</button>
          <span className="lg:hidden font-semibold flex items-center gap-1.5"><Zap size={17} className="text-accent" /> RecruitFlow</span>
          <div className="hidden sm:flex items-center gap-2 bg-surface border border-line rounded-lg px-3 py-1.5 flex-1 max-w-md">
            <Search size={15} className="text-muted shrink-0" />
            <input value={s.search} onChange={(e) => s.setSearch(e.target.value)} placeholder="Search recruiters, candidates, emails…" className="bg-transparent text-sm w-full outline-none placeholder:text-muted/60" aria-label="Global search" />
          </div>
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-muted"><span className={`w-2 h-2 rounded-full ${s.settings.linkedinConnected ? "bg-emerald-400" : "bg-red-400"}`} /> Automation {s.settings.demoMode ? "· Demo" : "· Live"}</span>
          <div className="relative ml-auto">
            <button className="relative p-2 text-muted hover:text-fg cursor-pointer" aria-label="Notifications" onClick={() => setNotif(!notif)}><Bell size={18} />{pendingFu > 0 && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400" />}</button>
            {notif && <div className="absolute right-0 mt-1 w-72 bg-surface border border-line rounded-xl shadow-2xl p-3 z-50">
              <div className="text-sm font-medium mb-2">Notifications</div>
              {s.activity.slice(0, 4).map((a) => <div key={a.id} className="text-xs text-muted py-1 border-b border-line/60 last:border-0">{a.text}</div>)}
              {pendingFu > 0 && <button className="text-xs text-accent mt-2 cursor-pointer" onClick={() => { s.setView("followups"); setNotif(false); }}>{pendingFu} follow-up(s) pending →</button>}
            </div>}
          </div>
          <select aria-label="Date filter" className="hidden md:block bg-surface border border-line rounded-lg text-xs px-2 py-1.5" defaultValue="24h" onChange={(e) => { if (e.target.value !== "24h") s.setToast("Global date filter applies in Job Discovery"); }}>
            <option value="24h">Last 24 hours</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option>
          </select>
          <button className="hidden sm:inline-flex items-center gap-1.5 bg-accent text-black text-sm font-semibold rounded-lg px-3 py-1.5 hover:bg-accent2 cursor-pointer" onClick={() => s.setView("discovery")}><Zap size={14} /> Quick action</button>
          <div className="flex items-center gap-2 pl-1">
            <span className="w-8 h-8 rounded-full bg-surface2 border border-line flex items-center justify-center text-xs font-semibold">AR</span>
            <span className="hidden xl:block text-xs leading-tight">A. Recruiter<br /><span className="text-muted">Admin</span></span><ChevronDown size={14} className="text-muted hidden xl:block" />
          </div>
        </div>
        {mobileNav && <div className="lg:hidden border-t border-line p-3 max-h-[60vh] overflow-y-auto">{nav}</div>}
        <div className="sm:hidden px-4 pb-3"><div className="flex items-center gap-2 bg-surface border border-line rounded-lg px-3 py-1.5"><Search size={15} className="text-muted" /><input value={s.search} onChange={(e) => s.setSearch(e.target.value)} placeholder="Search…" className="bg-transparent text-sm w-full outline-none" aria-label="Global search mobile" /></div></div>
      </header>
      <main className="px-4 py-5 max-w-[1400px] mx-auto w-full">
        <View />
        <footer className="mt-10 pt-4 border-t border-line text-xs text-muted flex flex-wrap gap-2 justify-between">
          <span>C2C RecruitFlow · Demo data is simulated and labelled. Live LinkedIn/Gmail/AI require credentials in .env (server-side only).</span>
          <span className="flex items-center gap-1"><CheckCircle2 size={13} className="text-accent" /> Approvals required before every send</span>
        </footer>
      </main>
    </div>
    {s.toast && <div role="status" className="fixed bottom-4 right-4 z-[60] bg-surface2 border border-emerald-500/40 text-sm rounded-xl px-4 py-3 shadow-2xl max-w-sm flex gap-2 items-start"><CheckCircle2 size={17} className="text-accent shrink-0 mt-0.5" />{s.toast}</div>}
  </div>;
}

export default function Page() { return <StoreProvider><Shell /></StoreProvider>; }
