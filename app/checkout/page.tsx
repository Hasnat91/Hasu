"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore, type Address, type Mode } from "@/lib/store";
import { CFG, byId, deliveryFee, money } from "@/lib/data";
import AddressFields, { addrError } from "@/components/AddressFields";
import { NeedLogin } from "@/components/Shell";

const PROMOS = [{ code: "WELCOME10", pct: 10, min: 500 }];

export default function Checkout() {
  const st = useStore();
  const { t } = st;
  const router = useRouter();
  const [mode, setMode] = useState<Mode | "">("");
  const [pay, setPay] = useState<"cod" | "online">("cod");
  const [a, setA] = useState<Address>({ dist: "Dhaka City", thana: "", addr: "", ph: "" });
  const [edit, setEdit] = useState(false);
  const [pcOpen, setPcOpen] = useState(false);
  const [pc, setPc] = useState("");
  const [promo, setPromo] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (st.address && !a.addr) setA(st.address); }, [st.address]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!st.ready) return <h1>{t("Checkout")}</h1>;
  if (!st.user) return <NeedLogin title="Checkout" />;
  if (!st.cart.length) return (<><h1>{t("Checkout")}</h1><div className="card m">{t("Nothing to check out.")}</div></>);

  const modes = [...new Set(st.cart.map((l) => l.mode))];
  const m: Mode = mode && modes.includes(mode) ? mode : modes[0];
  const L = st.cart.filter((l) => l.mode === m && byId(l.itemId));
  const hasRent = m === "rent";
  const items = L.reduce((x, l) => { const i = byId(l.itemId)!; return x + (l.mode === "buy" ? i.sell : i.rent); }, 0);
  const sellers = new Set(L.map((l) => byId(l.itemId)!.seller)).size;
  const del = deliveryFee(a.dist, hasRent, sellers);
  const p = PROMOS.find((x) => x.code === promo);
  const dis = p ? Math.round((items * p.pct) / 100) : 0;
  const total = items + del - dis, now = pay === "online" ? total : del;
  const saved = !!(a.addr && a.thana && !edit && st.address);
  const nidOk = st.nid.f && st.nid.b;
  const blockArea = hasRent && !CFG.rentDistricts.includes(a.dist);
  const blocked = (hasRent && !nidOk) || blockArea;

  const applyPromo = () => {
    const x = PROMOS.find((y) => y.code === pc.trim().toUpperCase());
    if (!x) return setErr({ pc: "This code is not valid." });
    if (items < x.min) return setErr({ pc: `The minimum order for this code is ${money(x.min)}.` });
    setPromo(x.code); setErr({});
  };
  const place = () => {
    const e = addrError(a);
    if (e) return setErr({ addr: e });
    const id = 1000 + st.orders.length + 1;
    st.set((s) => ({
      orders: [{ id, t: Date.now(), lines: L, pay, total, now, del, disc: dis, dist: a.dist, thana: a.thana, addr: a.addr, status: "Awaiting payment" }, ...s.orders],
      cart: s.cart.filter((l) => l.mode !== m),
      address: s.address || a,
    }));
    st.notify(`Order #${id} is waiting for payment. Pay within ${CFG.payMin} minutes.`);
    router.push("/orders");
    st.toast(t("Order placed. Please complete the payment"));
  };

  return (
    <>
      <h1>{t("Checkout")}</h1>
      {modes.length > 1 && (
        <div className="card">
          <div className="m">{t("Buy and rent items are checked out separately.")}</div>
          <div className="row">{modes.map((x) => <button key={x} className={`chip ${x === m ? "on" : ""}`} onClick={() => setMode(x)}>{t(x === "buy" ? "Buy items" : "Rent items")}</button>)}</div>
        </div>
      )}
      <h2>1. {t("Delivery address")}</h2>
      {saved ? (
        <div className="card"><div className="row sp"><div><b>{t("Deliver to")}</b><div className="m">{a.addr}, {a.thana}, {a.dist}</div></div><button className="chip" onClick={() => setEdit(true)}>{t("Change")}</button></div></div>
      ) : (
        <><AddressFields v={a} onChange={setA} />{err.addr && <div className="err">{err.addr}</div>}</>
      )}
      {hasRent && (
        <div className="card">
          <h2>{t("NID verification")}</h2>
          <div className="m">Needed only for renting. We check it by hand at inspection.</div>
          {nidOk ? <span className="pill n">Uploaded, pending manual check</span> : <Link className="chip" href="/profile">{t("Open profile to upload NID")}</Link>}
        </div>
      )}
      <h2>2. {t("Payment method")}</h2>
      <div className="card" style={{ cursor: "pointer", ...(pay === "cod" ? { borderColor: "var(--pink)", background: "var(--pinkbg)" } : {}) }} onClick={() => setPay("cod")}>
        <b>{t("Cash on Delivery")}</b><span className="m">{t("Pay delivery charge upfront, the rest on delivery")}</span>
      </div>
      <div className="card" style={{ cursor: "pointer", ...(pay === "online" ? { borderColor: "var(--pink)", background: "var(--pinkbg)" } : {}) }} onClick={() => setPay("online")}>
        <b>{t("Online Payment")}</b><span className="m">{t("Pay full amount instantly")}</span>
      </div>
      <div className="card">
        {promo ? (
          <><h2>{t("Promo code")}</h2><div className="row sp"><b>{promo}</b><button className="chip" onClick={() => { setPromo(""); setPc(""); }}>{t("Remove")}</button></div></>
        ) : !pcOpen ? (
          <button className="chip" style={{ alignSelf: "flex-start" }} onClick={() => setPcOpen(true)}>{t("Have a promo code?")}</button>
        ) : (
          <><h2>{t("Promo code")}</h2><div className="row"><input className="in" placeholder={t("Enter code")} value={pc} onChange={(e) => setPc(e.target.value)} aria-label="Promo code" /><button className="chip" onClick={applyPromo}>{t("Apply")}</button></div><div className="m">Demo code: WELCOME10</div></>
        )}
        {err.pc && <div className="err">{err.pc}</div>}
      </div>
      <div className="card">
        <h2>{t("Order summary")}</h2>
        <div className="row sp"><span>{t(hasRent ? "Rent" : "Items (buy)")}</span><span>{money(items)}</span></div>
        <div className="row sp"><span>{t("Delivery fee")}{hasRent ? " (pickup and return)" : ""}</span><span>{money(del)}</span></div>
        {dis > 0 && <div className="row sp"><span>Promo discount ({promo})</span><span>−{money(dis)}</span></div>}
        <div className="row sp"><b>{t("Total")}</b><b>{money(total)}</b></div>
        <div className="row sp"><b>{t("Pay now")}</b><b style={{ color: "var(--pink)" }}>{money(now)}</b></div>
        {total > now && <div className="row sp m"><span>{t("Pay on delivery")}</span><span>{money(total - now)}</span></div>}
        <div className="m">After you place the order you have {CFG.payMin} minutes to pay. Otherwise it is cancelled. After payment you can cancel within {CFG.cancelMin} minutes.</div>
        {sellers > 1 && <div className="m">Your items come from {sellers} sellers, so they become {sellers} separate deliveries, each with its own delivery fee.</div>}
      </div>
      {blockArea && <div className="err">Renting is not available in {a.dist} yet. Available in: {CFG.rentDistricts.join(", ")}.</div>}
      {hasRent && !nidOk && <div className="err">{t("Add your NID photos to rent.")}</div>}
      <button className="btn" disabled={blocked} onClick={place}>{t("Place Order")}</button>
    </>
  );
}
