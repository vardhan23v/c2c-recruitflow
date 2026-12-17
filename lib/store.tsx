"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { State, View } from "./types";
import { seedState } from "./seed";
import { uid } from "./services";

const KEY = "c2c-recruitflow-v3";
interface Ctx extends State {
  view: View; setView: (v: View) => void; search: string; setSearch: (s: string) => void;
  toast: string; setToast: (s: string) => void;
  update: (fn: (s: State) => State) => void;
  log: (kind: string, text: string) => void;
  reset: () => void;
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error("store"); return c; };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => seedState());
  const [view, setView] = useState<View>("overview");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  useEffect(() => { try { const raw = localStorage.getItem(KEY); if (raw) setState(JSON.parse(raw)); } catch { /* seed */ } }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ } }, [state]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3500); return () => clearTimeout(t); }, [toast]);

  const update = (fn: (s: State) => State) => setState((s) => fn(s));
  const log = (kind: string, text: string) => setState((s) => ({ ...s, activity: [{ id: uid(), kind, text, at: new Date().toISOString() }, ...s.activity].slice(0, 60) }));
  const reset = () => { const s = seedState(); setState(s); setToast("Demo data reset"); };
  return <C.Provider value={{ ...state, view, setView, search, setSearch, toast, setToast, update, log, reset }}>{children}</C.Provider>;
}
export const fmtDate = (iso: string) => iso ? new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
export const rel = (iso: string) => { const h = (Date.now() - +new Date(iso)) / 3600_000; return h < 1 ? `${Math.max(1, Math.round(h * 60))}m ago` : h < 48 ? `${Math.round(h)}h ago` : `${Math.round(h / 24)}d ago`; };
