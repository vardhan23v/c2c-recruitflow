"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { State, View } from "./types";
import { seedState } from "./seed";
import { uid } from "./services";

const KEY = "c2c-recruitflow-v4";
export type ToastTone = "success" | "error" | "info";
export interface Toast { msg: string; tone: ToastTone }
interface Ctx extends State {
  view: View; setView: (v: View) => void; search: string; setSearch: (s: string) => void;
  toast: Toast | null; setToast: (s: string | Toast) => void; fail: (s: string) => void;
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
  const [toast, setToastState] = useState<Toast | null>(null);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<State>;
        // Merge over fresh seed so shape drift can't white-screen the app.
        setState({ ...seedState(), ...parsed, reviews: parsed.reviews ?? {}, settings: { ...seedState().settings, ...(parsed.settings ?? {}) } });
      }
    } catch { /* fall back to seed */ }
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ } } }, [state]);
  useEffect(() => { if (!toast || toast.tone === "error") return; const t = setTimeout(() => setToastState(null), 3500); return () => clearTimeout(t); }, [toast]);
  const setToast = useCallback((s: string | Toast) => { if (typeof s === "string" && !s) { setToastState(null); return; } setToastState(typeof s === "string" ? { msg: s, tone: "success" } : s); }, []);
  const fail = useCallback((s: string) => setToastState({ msg: s, tone: "error" }), []);
  const update = (fn: (s: State) => State) => setState((s) => fn(s));
  const log = (kind: string, text: string) => setState((s) => ({ ...s, activity: [{ id: uid(), kind, text, at: new Date().toISOString() }, ...s.activity].slice(0, 60) }));
  const reset = () => { setState(seedState()); setToast("Demo data reset"); };
  return <C.Provider value={{ ...state, view, setView, search, setSearch, toast, setToast, fail, update, log, reset }}>{children}</C.Provider>;
}
export const fmtDate = (iso: string) => iso ? new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
export const rel = (iso: string) => { const h = (Date.now() - +new Date(iso)) / 3600_000; return h < 1 ? `${Math.max(1, Math.round(h * 60))}m ago` : h < 48 ? `${Math.round(h)}h ago` : `${Math.round(h / 24)}d ago`; };
