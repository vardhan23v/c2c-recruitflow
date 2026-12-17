"use client";
import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-surface border border-line rounded-xl shadow-[0_1px_0_rgba(255,255,255,.03)_inset] ${className}`}>{children}</div>;
}
export function SectionTitle({ title, sub, action, eyebrow }: { title: string; sub?: string; action?: ReactNode; eyebrow?: string }) {
  return <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
    <div className="min-w-0">{eyebrow && <div className="text-[11px] font-semibold uppercase tracking-widest text-accent mb-1">{eyebrow}</div>}
      <h1 className="text-[22px] leading-tight font-semibold tracking-tight">{title}</h1>{sub && <p className="text-sm text-muted mt-1 max-w-prose">{sub}</p>}</div>{action}</div>;
}
export function Btn({ variant = "primary", size = "md", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "outline"; size?: "sm" | "md" }) {
  const v = { primary: "bg-accent text-black font-semibold hover:bg-accent2", ghost: "text-muted hover:text-fg hover:bg-surface2", danger: "bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25", outline: "border border-line text-fg hover:bg-surface2" }[variant];
  const sz = size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm min-h-[36px]";
  return <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-lg transition disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${sz} ${v} ${className}`} />;
}
export const Input = ({ className = "", ...p }: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...p} className={`bg-bg border border-line-strong/60 rounded-lg px-3 py-1.5 text-sm w-full placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${className}`} />);
export const Select = ({ className = "", children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...p} className={`bg-bg border border-line-strong/60 rounded-lg px-2.5 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 ${className}`}>{children}</select>);
export const Label = ({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) => <label htmlFor={htmlFor} className="block text-xs font-medium text-muted mb-1">{children}</label>;
const tones: Record<string, string> = {
  green: "bg-success/12 text-success border-success/25", amber: "bg-warning/12 text-warning border-warning/25",
  red: "bg-danger/12 text-danger border-danger/25", slate: "bg-slate-400/10 text-slate-300 border-slate-400/20", teal: "bg-accent2/12 text-accent2 border-accent2/25", violet: "bg-info/12 text-info border-info/25",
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
export function Empty({ text, title, action }: { text: string; title?: string; action?: ReactNode }) {
  return <div className="py-10 px-4 text-center">
    {title && <div className="text-sm font-medium text-fg mb-1">{title}</div>}
    <p className="text-sm text-muted">{text}</p>{action && <div className="mt-3">{action}</div>}</div>;
}
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useRef(`modal-${Math.random().toString(36).slice(2, 8)}`).current;
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="bg-surface border border-line rounded-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-line sticky top-0 bg-surface"><h3 id={titleId} className="font-semibold">{title}</h3>
      <button ref={closeRef} onClick={onClose} aria-label="Close dialog" className="text-muted hover:text-fg cursor-pointer text-2xl leading-none w-9 h-9">×</button></div>
      <div className="p-5">{children}</div></div></div>;
}
export function ModeTag({ live }: { live?: boolean }) {
  return live ? <Badge tone="green">Live integration</Badge> : <Badge tone="amber">Simulated / Demo</Badge>;
}
export const th = "text-left text-[11px] uppercase tracking-wide text-muted font-medium px-3 py-2 border-b border-line bg-surface2/60";
export const td = "px-3 py-2.5 text-sm border-b border-line/60 align-top";
