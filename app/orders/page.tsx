"use client";
import { useStore } from "@/lib/store";
import { CFG, byId, fd, money } from "@/lib/data";
import { NeedLogin } from "@/components/Shell";

const STEPS = ["Confirmed", "Picked up", "Inspection", "Delivered"];

export default function Orders() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("My orders")}</h1>;
  if (!st.user) return <NeedLogin title="My orders" />;
  const setStatus = (id: number, status: "Confirmed" | "Cancelled") =>
    st.set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
  return (
    <>
      <h1>{t("My orders")}</h1>
      {!st.orders.length && <div className="card m">{t("No orders yet.")}</div>}
      {st.orders.map((o) => {
        const aw = o.status === "Awaiting payment";
        return (
          <div className="card" key={o.id}>
            <div className="row sp"><b>Order #{o.id}</b><span className={`pill ${o.status !== "Confirmed" ? "n" : ""}`}>{t(o.status)}</span></div>
            {aw && (
              <div className="card" style={{ borderColor: "var(--pink)", background: "var(--pinkbg)" }}>
                <b>Pay {money(o.now)} within {CFG.payMin} minutes</b>
                <span className="m">After that the order is cancelled and the items go back on sale.</span>
                <div className="row wrap">
                  <button className="btn g" onClick={() => { setStatus(o.id, "Confirmed"); st.toast(t("Payment received (demo)")); }}>{t("Pay now (demo gateway)")}</button>
                  <button className="chip" onClick={() => setStatus(o.id, "Cancelled")}>{t("Cancel order")}</button>
                </div>
              </div>
            )}
            <div className="steps">{STEPS.map((x, k) => <div key={x} className={k === 0 && o.status === "Confirmed" ? "d" : ""}><i />{t(x)}</div>)}</div>
            {o.lines.map((l) => {
              const i = byId(l.itemId);
              return i ? <div className="m" key={l.id}>{i.name} · {t(l.mode)}{l.mode === "rent" ? ` · ${fd(l.start!)} to ${fd(l.start! + CFG.rentDays - 1)}` : ""}</div> : null;
            })}
            <div className="row sp"><span className="m">{aw ? "To pay now" : "Paid now"} {money(o.now)} · {o.pay === "cod" ? "COD" : "Online"}</span><b>{money(o.total)}</b></div>
          </div>
        );
      })}
    </>
  );
}
