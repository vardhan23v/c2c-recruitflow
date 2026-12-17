"use client";
import { useState } from "react";
import { AlertTriangle, BarChart3, Bell, Building2, CalendarClock, CheckCircle2, Filter, LayoutDashboard, Linkedin, Mail, MailCheck, Radar, Reply, Search, Settings as SettingsIcon, Sparkles, Users, Zap } from "lucide-react";
import { StoreProvider, useApp } from "@/lib/store";
import type { View } from "@/lib/types";
import { Analytics, LinkedInAuth, SettingsView } from "@/components/views-insights";
import { Candidates, Overview } from "@/components/views-core";
import { Discovery, Filtering, Recruiters } from "@/components/views-discovery";
import { Campaigns, Followups, History, Replies, ResumeCustomization } from "@/components/views-pipeline";

const NAV_GROUPS: { group: string; items: { id: View; label: string; icon: typeof LayoutDashboard; step?: string }[] }[] = [
  { group: "Workspace", items: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "candidates", label: "Candidates", icon: Users },
  ]},
  { group: "Pipeline", items: [
    { id: "discovery", label: "Job Discovery", icon: Radar, step: "1 Discover" },
    { id: "filtering", label: "Lead Filtering", icon: Filter, step: "2 Filter" },
    { id: "recruiters", label: "Recruiter Database", icon: Building2, step: "3 Extract" },
    { id: "linkedin", label: "LinkedIn Authentication", icon: Linkedin, step: "4 Verify" },
    { id: "resume", label: "Resume Customization", icon: Sparkles, step: "5 Review" },
    { id: "campaigns", label: "Email Campaigns", icon: Mail, step: "6 Contact" },
    { id: "history", label: "Outreach History", icon: MailCheck },
    { id: "followups", label: "Follow-up Management", icon: CalendarClock },
    { id: "replies", label: "Reply Detection", icon: Reply },
  ]},
  { group: "Track", items: [
    { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
  ]},
  { group: "System", items: [
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ]},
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
  const pendingFu = s.outreach.filter((o) => {
    const age = (Date.now() - +new Date(o.timestamp)) / 86400_000;
    return o.email_sent_status === "sent" && o.mode === "live" && !o.replied && o.followup_count === 0 && age >= s.settings.followupDays;
  }).length;
  const View = VIEWS[s.view];
  const nav = <nav aria-label="Primary" className="space-y-4">{NAV_GROUPS.map((g) => <div key={g.group}>
    <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted/80">{g.group}</div>
    <div className="space-y-0.5">{g.items.map((n) => {
      const badge = n.id === "followups" && pendingFu > 0 ? pendingFu : n.id === "replies" ? s.replies.length : null;
      const active = s.view === n.id;
      return <button key={n.id} aria-current={active ? "page" : undefined} onClick={() => { s.setView(n.id); setMobileNav(false); }} className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left cursor-pointer transition min-h-[36px] ${active ? "bg-accent/12 text-accent font-medium" : "text-muted hover:text-fg hover:bg-surface2"}`}>
        <n.icon size={17} className="shrink-0" /><span className="flex-1 truncate">{n.label}</span>
        {n.step && <span className="text-[10px] text-muted/70 hidden xl:block">{n.step}</span>}
        {badge != null && badge > 0 && <span className="text-[11px] bg-accent text-black font-semibold rounded-full px-1.5 py-0.5">{badge}</span>}
      </button>;
    })}</div></div>)}</nav>;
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
        <div className="text-accent/80 font-medium">v1.1 · Pipeline redesign</div>
      </div>
    </aside>

    <div className="flex-1 min-w-0">
      <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur border-b border-line">
        <div className="flex items-center gap-2 px-4 py-3 max-w-[1400px] mx-auto">
          <button className="lg:hidden text-muted px-2 py-1 cursor-pointer" aria-label="Menu" aria-expanded={mobileNav} aria-controls="mobile-nav" onClick={() => setMobileNav(!mobileNav)}>☰</button>
          <span className="lg:hidden font-semibold flex items-center gap-1.5"><Zap size={17} className="text-accent" /> RecruitFlow</span>
          <div className="flex items-center gap-2 bg-surface border border-line rounded-lg px-3 py-1.5 flex-1 min-w-0 max-w-md focus-within:ring-2 focus-within:ring-accent/70">
            <Search size={15} className="text-muted shrink-0" />
            <input value={s.search} onChange={(e) => s.setSearch(e.target.value)} placeholder="Search recruiters, candidates, emails…" className="bg-transparent text-sm w-full min-w-0 outline-none placeholder:text-muted" aria-label="Global search" />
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
          <button className="hidden sm:inline-flex items-center gap-1.5 bg-accent text-black text-sm font-semibold rounded-lg px-3 py-1.5 hover:bg-accent2 cursor-pointer" onClick={() => s.setView("discovery")}><Radar size={14} /> Run discovery</button>
          <button className="flex items-center gap-2 pl-1 cursor-pointer" aria-label="Open settings" onClick={() => s.setView("settings")}>
            <span className="w-8 h-8 rounded-full bg-surface2 border border-line flex items-center justify-center text-xs font-semibold">AR</span>
            <span className="hidden xl:block text-xs leading-tight text-left">A. Recruiter<br /><span className="text-muted">Admin</span></span>
          </button>
        </div>
        {mobileNav && <div id="mobile-nav" className="lg:hidden border-t border-line p-3 max-h-[60vh] overflow-y-auto">{nav}</div>}
      </header>
      <main className="px-4 py-5 max-w-[1400px] mx-auto w-full">
        <View />
        <footer className="mt-10 pt-4 border-t border-line text-xs text-muted flex flex-wrap gap-2 justify-between">
          <span>C2C RecruitFlow · Demo data is simulated and labelled. Live LinkedIn/Gmail/AI require credentials in .env (server-side only).</span>
          <span className="flex items-center gap-3"><a href="/privacy" className="hover:text-fg underline-offset-2 hover:underline">Privacy Policy</a><span className="flex items-center gap-1"><CheckCircle2 size={13} className="text-accent" /> Approvals required before every send</span></span>
        </footer>
      </main>
    </div>
    {s.toast && <div role={s.toast.tone === "error" ? "alert" : "status"} className={`fixed bottom-4 right-4 z-[60] bg-surface2 text-sm rounded-xl px-4 py-3 shadow-2xl max-w-sm flex gap-2 items-start border ${s.toast.tone === "error" ? "border-danger/50" : "border-accent/40"}`}>{s.toast.tone === "error" ? <AlertTriangle size={17} className="text-danger shrink-0 mt-0.5" /> : <CheckCircle2 size={17} className="text-accent shrink-0 mt-0.5" />}<span className="flex-1">{s.toast.msg}</span><button aria-label="Dismiss notification" className="text-muted hover:text-fg cursor-pointer shrink-0" onClick={() => s.setToast("")}>×</button></div>}
  </div>;
}

export default function Page() { return <StoreProvider><Shell /></StoreProvider>; }
