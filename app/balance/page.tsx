"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CFG, money } from "@/lib/data";
import { NeedLogin } from "@/components/Shell";

export default function Wallet() {
  const st = useStore();
  const { t } = st;
  const [open, setOpen] = useState(false);
  const [w, setW] = useState({ method: "bKash", acct: "", amt: "" });
  const [err, setErr] = useState("");
  if (!st.ready) return <h1>{t("Wallet")}</h1>;
  if (!st.user) return <NeedLogin title="Wallet" />;
  const bal = 0;
  const withdraw = () => {
    if (!w.acct.trim()) return setErr("Enter the account number.");
    if (!(Number(w.amt) >= CFG.minWd)) return setErr(`Amount must be at least ${money(CFG.minWd)}`);
    if (Number(w.amt) > bal) return setErr("Amount is more than your wallet balance.");
  };
  return (
    <>
      <h1>{t("Wallet")}</h1>
      <div className="card">
        <span className="lb">{t("Available")}</span>
        <b style={{ fontSize: 32 }}>{money(bal)}</b>
        <span className="m">Earnings and refunds are added to your wallet right away. Withdraw any time, minimum {money(CFG.minWd)}, no fee.</span>
      </div>
      {open ? (
        <>
          <h2>{t("Withdraw")}</h2>
          <select className="in" value={w.method} onChange={(e) => setW({ ...w, method: e.target.value })} aria-label="Method">
            {["bKash", "Nagad", "Rocket", "Bank"].map((m) => <option key={m} value={m}>{t(m)}</option>)}
          </select>
          <input className="in" placeholder={t("Account number")} value={w.acct} onChange={(e) => setW({ ...w, acct: e.target.value })} aria-label="Account number" />
          <input className="in" type="number" inputMode="numeric" placeholder={t("Amount (TK)")} value={w.amt} onChange={(e) => setW({ ...w, amt: e.target.value })} aria-label="Amount" />
          {err && <div className="err">{err}</div>}
          <button className="btn" onClick={withdraw}>{t("Request withdrawal")}</button>
        </>
      ) : <button className="btn" onClick={() => setOpen(true)}>{t("Withdraw money")}</button>}
      <h2>{t("History")}</h2>
      <div className="card m">{t("No transactions yet.")}</div>
      <div className="m">Demo: the real wallet (earnings, refunds, withdrawals to bKash/Nagad/bank) is connected in step 2.</div>
    </>
  );
}
