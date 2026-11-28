"use client";
// Demo app state that lives in the visitor's browser (localStorage).
// Step 2 moves users, cart, orders and listings into the database; the components keep using this hook.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import BN from "./lang-bn.json";

export type Mode = "buy" | "rent";
/** Copy of the item kept in the cart, so the cart works without asking the server again. Prices are re-checked at checkout. */
export type CartItem = { id: number; name: string; cat: string; sell: number; rent: number; seller: string; photo: string };
export type CartLine = { id: number; itemId: number; mode: Mode; start?: number; item: CartItem };
export type FollowedSeller = { slug: string; name: string };
export type User = { name: string; phone: string; email?: string };
export type Address = { dist: string; thana: string; addr: string; ph: string };
export type Order = {
  id: number; t: number; lines: CartLine[]; pay: "cod" | "online";
  total: number; now: number; del: number; disc: number;
  dist: string; thana: string; addr: string; status: "Awaiting payment" | "Confirmed" | "Cancelled";
};
export type Listing = {
  id: number; name: string; cat: string; type: string; sizes: string[]; color: string; cond: string;
  desc: string; orig: number; sell: number; rent: number; status: "pending_approval" | "live" | "paused"; t: number; photos: string[];
};
export type Note = { txt: string; t: number; read: boolean };

type State = {
  lang: "en" | "bn";
  user: User | null;
  users: (User & { pw: string })[];
  cart: CartLine[];
  fav: number[];
  follow: FollowedSeller[];
  orders: Order[];
  listings: Listing[];
  notes: Note[];
  address: Address | null;
  recent: number[];
  nid: { f: boolean; b: boolean };
};

const DEMO_USER = { name: "Demo User", phone: "01700000001", pw: "Demo1234" };
const INITIAL: State = {
  lang: "en", user: null, users: [DEMO_USER], cart: [], fav: [], follow: [], orders: [], listings: [],
  notes: [], address: null, recent: [], nid: { f: false, b: false },
};
const KEY = "sw-demo-v2";

type Ctx = State & {
  ready: boolean;
  set: (fn: (s: State) => Partial<State>) => void;
  t: (s: string) => string;
  toast: (m: string) => void;
  toastMsg: string;
  notify: (txt: string) => void;
};

const StoreCtx = createContext<Ctx | null>(null);
const LANG = BN as Record<string, string>;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...INITIAL, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      // Uploaded photo previews are temporary browser links, so they are not saved.
      localStorage.setItem(KEY, JSON.stringify({ ...s, listings: s.listings.map((l) => ({ ...l, photos: [] })) }));
    } catch {}
    document.documentElement.lang = s.lang === "bn" ? "bn" : "en";
  }, [s, ready]);

  const set = useCallback((fn: (s: State) => Partial<State>) => setS((p) => ({ ...p, ...fn(p) })), []);
  const t = useCallback((x: string) => (s.lang === "bn" && LANG[x]) || x, [s.lang]);
  const toast = useCallback((m: string) => {
    setToast(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2600);
  }, []);
  const notify = useCallback((txt: string) => set((p) => ({ notes: [{ txt, t: Date.now(), read: false }, ...p.notes] })), [set]);

  const value = useMemo(() => ({ ...s, ready, set, t, toast, toastMsg, notify }), [s, ready, set, t, toast, toastMsg, notify]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}

/** Translate a fixed English string when the visitor picked Bangla. Usable inside server components. */
export function T({ children }: { children: string }) {
  const { t } = useStore();
  return <>{t(children)}</>;
}
