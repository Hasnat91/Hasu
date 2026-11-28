"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { money } from "@/lib/data";
import ItemImage from "@/components/ItemImage";
import { NeedLogin } from "@/components/Shell";

const LABEL = { pending_approval: "Pending approval", live: "Live", paused: "Paused" };

export default function Listings() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("My listings")}</h1>;
  if (!st.user) return <NeedLogin title="My listings" />;
  const upd = (id: number, ch: Partial<(typeof st.listings)[number]> | null) =>
    st.set((s) => ({ listings: ch ? s.listings.map((l) => (l.id === id ? { ...l, ...ch } : l)) : s.listings.filter((l) => l.id !== id) }));
  return (
    <>
      <h1>{t("My listings")}</h1>
      {!st.listings.length && <div className="card m">{t("You have not listed anything yet.")}</div>}
      {st.listings.map((i) => (
        <div className="card" key={i.id}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            {i.photos[0] && <div style={{ width: 64, flex: "0 0 64px" }}><ItemImage src={i.photos[0]} alt={i.name} height={84} sizes="64px" /></div>}
            <div className="g" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div className="row sp"><b>{i.name}</b><span className={`pill ${i.status === "live" ? "" : "n"}`}>{t(LABEL[i.status])}</span></div>
              <span className="m">{t(i.cat)} · {t(i.cond)}{i.sell ? ` · sell ${money(i.sell)}` : ""}{i.rent ? ` · rent ${money(i.rent)}` : ""}</span>
            </div>
          </div>
          <div className="row wrap">
            {i.status === "live" && <button className="chip" onClick={() => upd(i.id, { status: "paused" })}>{t("Pause")}</button>}
            {i.status === "paused" && <button className="chip" onClick={() => upd(i.id, { status: "live" })}>{t("Resume")}</button>}
            <button className="chip" style={{ color: "var(--pink)" }} onClick={() => upd(i.id, null)}>{t("Delete")}</button>
            {i.status === "pending_approval" && <button className="chip" onClick={() => upd(i.id, { status: "live" })}>{t("Demo admin: approve")}</button>}
          </div>
        </div>
      ))}
      <Link className="btn" href="/sell">{t("List an item")}</Link>
      <div className="m">Demo: listings are saved only in this browser. In step 2 they are saved in the database and appear in Browse after approval.</div>
    </>
  );
}
