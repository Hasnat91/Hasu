"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { byId, fd, money, CFG } from "@/lib/data";
import ItemImage from "@/components/ItemImage";

export default function Cart() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("Cart")}</h1>;
  const lines = st.cart.filter((l) => byId(l.itemId));
  if (!lines.length) return (<><h1>{t("Cart")}</h1><div className="card m">{t("Your cart is empty.")}</div><Link className="btn" href="/browse">{t("Browse items")}</Link></>);
  const sub = lines.reduce((a, l) => { const i = byId(l.itemId)!; return a + (l.mode === "buy" ? i.sell : i.rent); }, 0);
  return (
    <>
      <h1>{t("Cart")}</h1>
      {lines.map((l) => {
        const i = byId(l.itemId)!;
        return (
          <div className="card" key={l.id}>
            <div className="row" style={{ alignItems: "flex-start" }}>
              <Link href={`/item/${i.id}`} style={{ width: 64, flex: "0 0 64px" }}><ItemImage src={i.photos[0]} alt={i.name} height={84} sizes="64px" /></Link>
              <div className="g" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="row sp"><b>{i.name}</b><span className={`pill ${l.mode === "rent" ? "n" : ""}`}>{t(l.mode === "buy" ? "Buy" : "Rent")}</span></div>
                <div className="row sp"><span className="m">{l.mode === "rent" ? `${fd(l.start!)} to ${fd(l.start! + CFG.rentDays - 1)}` : "Qty 1"}</span><b>{money(l.mode === "buy" ? i.sell : i.rent)}</b></div>
              </div>
            </div>
            <button className="chip" style={{ alignSelf: "flex-start" }} onClick={() => st.set((s) => ({ cart: s.cart.filter((x) => x.id !== l.id) }))}>{t("Remove")}</button>
          </div>
        );
      })}
      <Link className="btn" href="/checkout">{t("Checkout")} · {money(sub)} + delivery</Link>
    </>
  );
}
