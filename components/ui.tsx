"use client";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-surface border border-line rounded-xl shadow-[0_1px_0_rgba(255,255,255,.03)_inset] ${className}`}>{children}</div>;
}
export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
    <div><h2 className="text-lg font-semibold tracking-tight">{title}</h2>{sub && <p className="text-sm text-muted mt-0.5">{sub}</p>}</div>{action}</div>;
}
export function Btn({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "outline" }) {
  const v = { primary: "bg-accent text-black font-semibold hover:bg-accent2", ghost: "text-muted hover:text-fg hover:bg-surface2", danger: "bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25", outline: "border border-line text-fg hover:bg-surface2" }[variant];
  return <button {...p} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${v} ${className}`} />;
}
export const Input = ({ className = "", ...p }: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...p} className={`bg-bg border border-line rounded-lg px-3 py-1.5 text-sm w-full placeholder:text-muted/60 ${className}`} />);
export const Select = ({ className = "", children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...p} className={`bg-bg border border-line rounded-lg px-2.5 py-1.5 text-sm ${className}`}>{children}</select>);
export const Label = ({ children }: { children: ReactNode }) => <label className="block text-xs font-medium text-muted mb-1">{children}</label>;
const tones: Record<string, string> = {
  green: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25", amber: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  red: "bg-red-500/12 text-red-300 border-red-500/25", slate: "bg-slate-400/10 text-slate-300 border-slate-400/20", teal: "bg-teal-500/12 text-teal-300 border-teal-500/25", violet: "bg-violet-500/12 text-violet-300 border-violet-500/25",
};
export function Badge({ tone = "slate", children }: { tone?: string; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${tones[tone] ?? tones.slate}`}>{children}</span>;
}
export function statusTone(s: string): string {
  const x = s.toLowerCase();
  if (x.includes("replied") || x === "sent" || x === "verified" || x === "approved" || x === "active") return "green";
  if (x.includes("pending") || x.includes("review")) return "amber";
  if (x.includes("fail") || x.includes("reject") || x.includes("mismatch")) return "red";
  return "slate";
}
export function Empty({ text }: { text: string }) { return <div className="py-10 text-center text-sm text-muted">{text}</div>; }
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3" onClick={onClose}>
    <div className="bg-surface border border-line rounded-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-line sticky top-0 bg-surface"><h3 className="font-semibold">{title}</h3>
      <button onClick={onClose} aria-label="Close" className="text-muted hover:text-fg cursor-pointer text-xl leading-none">×</button></div>
      <div className="p-5">{children}</div></div></div>;
}
export function ModeTag({ live }: { live?: boolean }) {
  return live ? <Badge tone="green">Live integration</Badge> : <Badge tone="amber">Simulated / Demo</Badge>;
}
export const th = "text-left text-[11px] uppercase tracking-wide text-muted font-medium px-3 py-2 border-b border-line bg-surface2/60";
export const td = "px-3 py-2.5 text-sm border-b border-line/60 align-top";
