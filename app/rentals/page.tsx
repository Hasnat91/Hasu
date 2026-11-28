"use client";
import { useStore } from "@/lib/store";
import { CFG, byId, fd, money } from "@/lib/data";
import { NeedLogin } from "@/components/Shell";

export default function Rentals() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("My rentals")}</h1>;
  if (!st.user) return <NeedLogin title="My rentals" />;
  const L = st.orders.filter((o) => o.status === "Confirmed").flatMap((o) => o.lines.filter((l) => l.mode === "rent").map((l) => ({ l, o })));
  return (
    <>
      <h1>{t("My rentals")}</h1>
      {!L.length && <div className="card m">{t("No rentals yet.")}</div>}
      {L.map(({ l, o }) => {
        const i = byId(l.itemId);
        if (!i) return null;
        return (
          <div className="card" key={l.id}>
            <b>{i.name}</b>
            <span className="m">Rental {fd(l.start!)} to {fd(l.start! + CFG.rentDays - 1)}</span>
            <span className="m">Return pickup {fd(l.start! + CFG.rentDays)} from 4 PM, then inspection, then back to the owner</span>
            <span className="m">Late fee {money(i.rent * CFG.late)} per day ({Math.round(CFG.late * 100)}% of rent). More than {CFG.lostDays} days late counts as lost. Fees are taken from your wallet.</span>
            <span className="pill">Order #{o.id} · {t(o.status)}</span>
          </div>
        );
      })}
    </>
  );
}
