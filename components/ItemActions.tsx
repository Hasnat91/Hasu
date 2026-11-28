"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { canBuy, CFG, money, rentConflict, type Item } from "@/lib/data";
import type { CartItem } from "@/lib/store";

export const snapshot = (i: Item): CartItem => ({ id: i.id, name: i.name, cat: i.cat, sell: i.sell, rent: i.rent, seller: i.seller, photo: i.photos[0] || "" });
import { CalIcon, ShareIcon } from "./Icons";

const stop = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); };

export function useCartActions() {
  const st = useStore();
  const router = useRouter();
  const addBuy = (i: Item) => {
    if (!canBuy(i)) return st.toast(st.t("Buying is not available for this item"));
    if (st.cart.some((l) => l.itemId === i.id && l.mode === "buy")) return st.toast(st.t("Already in your cart"));
    st.set((s) => ({ cart: [...s.cart, { id: Date.now(), itemId: i.id, mode: "buy", item: snapshot(i) }] }));
    st.toast(st.t("Added to cart"));
  };
  const addRent = (i: Item, start: number) => {
    st.set((s) => ({ cart: [...s.cart.filter((l) => !(l.itemId === i.id && l.mode === "rent")), { id: Date.now(), itemId: i.id, mode: "rent", start, item: snapshot(i) }] }));
    st.toast(st.t("Added to cart"));
  };
  const toggleFav = (i: Item) => {
    if (!st.user) { router.push("/login"); return st.toast(st.t("Please log in first")); }
    const on = st.fav.includes(i.id);
    st.set((s) => ({ fav: on ? s.fav.filter((x) => x !== i.id) : [...s.fav, i.id] }));
    st.toast(st.t(on ? "Removed from favorites" : "Saved to favorites"));
  };
  const share = async (url: string) => {
    try {
      if (navigator.share) await navigator.share({ url });
      else { await navigator.clipboard.writeText(url); st.toast(st.t("Link copied")); }
    } catch {}
  };
  return { addBuy, addRent, toggleFav, share };
}

export function HeartShare({ item, big = false }: { item: Item; big?: boolean }) {
  const { fav } = useStore();
  const { toggleFav, share } = useCartActions();
  const on = fav.includes(item.id);
  const cls = big ? "ibtn" : "heart";
  return (
    <span className="row" style={{ gap: 0 }}>
      <button className={cls} onClick={(e) => { stop(e); toggleFav(item); }} aria-label={on ? "Remove from favorites" : "Save to favorites"}>{on ? "♥" : "♡"}</button>
      <button className={cls} onClick={(e) => { stop(e); share(`${location.origin}/item/${item.id}`); }} aria-label="Share"><ShareIcon /></button>
    </span>
  );
}

/** BUY / RENT buttons. `card` = small purple buttons on a product card, otherwise the big buttons on the item page. */
export function BuyRent({ item, card = false }: { item: Item; card?: boolean }) {
  const { t } = useStore();
  const { addBuy } = useCartActions();
  const [open, setOpen] = useState(false);
  const buy = canBuy(item), ok = item.status === "live";
  return (
    <>
      {card ? (
        <div className="pbtns" style={{ marginTop: 10 }}>
          {buy && <button className="pbtn" disabled={!ok} onClick={(e) => { stop(e); addBuy(item); }}>{t("BUY")}</button>}
          {item.rent > 0 && <button className="pbtn" disabled={!ok} onClick={(e) => { stop(e); setOpen(true); }}>{t("RENT")}</button>}
        </div>
      ) : (
        <>
          {buy && <button className="btn" disabled={!ok} onClick={() => addBuy(item)}>{item.status === "sold" ? t("Sold") : t("Add to Cart - Buy")}</button>}
          {item.rent > 0 && <button className="btn o" disabled={!ok} onClick={() => setOpen(true)}>{t("Rent - choose dates")}</button>}
        </>
      )}
      {open && createPortal(<RentPicker item={item} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

/** Calendar pop-up for choosing the first day of a 3-day rental (same rules as the prototype). */
export function RentPicker({ item, onClose }: { item: Item; onClose: () => void }) {
  const { t } = useStore();
  const { addRent } = useCartActions();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const minRm = (() => { const d = new Date(today); d.setDate(d.getDate() + CFG.earliest); return (d.getFullYear() - today.getFullYear()) * 12 + d.getMonth() - today.getMonth(); })();
  const [rm, setRm] = useState(minRm);
  const [sel, setSel] = useState<number | null>(null);
  const f = new Date(today.getFullYear(), today.getMonth() + rm, 1);
  const n = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate();
  const off0 = Math.round((f.getTime() - today.getTime()) / 864e5);
  const lab = (o: number) => new Date(today.getTime() + o * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const cells: React.ReactNode[] = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((x) => <span key={x} className="w">{x}</span>);
  for (let k = f.getDay(); k > 0; k--) { const d = new Date(f); d.setDate(1 - k); cells.push(<button key={"p" + k} disabled>{d.getDate()}</button>); }
  for (let d = 1; d <= n; d++) {
    const o = off0 + d - 1, dis = rentConflict(item, o);
    const cls = [o === 0 ? "td" : "", o === sel ? "sel" : sel != null && o > sel && o < sel + CFG.rentDays ? "rg" : ""].join(" ");
    cells.push(<button key={d} className={cls} disabled={dis} onClick={() => setSel(o)}>{d}</button>);
  }
  const rest = (7 - ((f.getDay() + n) % 7)) % 7;
  for (let d = 1; d <= rest; d++) cells.push(<button key={"n" + d} disabled>{d}</button>);

  return (
    <div className="over" style={{ justifyContent: "center", alignItems: "center" }} onClick={(e) => { stop(e); onClose(); }}>
      <div className="card" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }} style={{ width: "min(440px,94%)", maxHeight: "92vh", overflow: "auto", background: "var(--bg)", gap: 14 }} role="dialog" aria-modal="true" aria-label="Choose rental dates">
        <div className="row sp" style={{ alignItems: "flex-start" }}>
          <h2 style={{ margin: 0 }}>{t("When would you like to start renting this?")}</h2>
          <button className="ibtn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="m">Select the starting date for your rental period. The end date is calculated automatically ({CFG.rentDays} days).</div>
        <div className="dfield"><CalIcon /><span>{sel != null ? lab(sel) : t("Choose a date")}</span></div>
        <div className="cal2">
          <div className="hd">
            <button disabled={rm <= minRm} onClick={() => setRm(rm - 1)} aria-label="Previous month">‹</button>
            <span>{f.toLocaleString("en-GB", { month: "long", year: "numeric" })}</span>
            <button disabled={rm >= minRm + 5} onClick={() => setRm(rm + 1)} aria-label="Next month">›</button>
          </div>
          <div className="g">{cells}</div>
        </div>
        {sel != null ? (
          <div className="card" style={{ gap: 4 }}>
            <div className="row sp"><span className="m">{t("Rental period")}</span><b>{lab(sel)} to {lab(sel + CFG.rentDays - 1)}</b></div>
            <div className="row sp"><span className="m">{t("Return pickup")}</span><b>{lab(sel + CFG.rentDays)}, from 4 PM</b></div>
            <div className="row sp"><span className="m">Rent ({CFG.rentDays} days)</span><b>{money(item.rent)}</b></div>
          </div>
        ) : <div className="m">{t("Grey dates are already booked or too soon.")}</div>}
        <button className="btn" disabled={sel == null} onClick={() => { if (sel != null) { addRent(item, sel); onClose(); } }}>{t("Add to Cart")}</button>
      </div>
    </div>
  );
}
