"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { NeedLogin } from "@/components/Shell";

const CATS = ["Order issue", "Dispute / damage claim", "Payment", "Delivery", "Rental", "Account", "Other"];

export default function Support() {
  const st = useStore();
  const { t } = st;
  const [f, setF] = useState({ oid: "", cat: "Order issue", msg: "" });
  const [tickets, setTickets] = useState<{ cat: string; msg: string; t: number }[]>([]);
  const [err, setErr] = useState("");
  if (!st.ready) return <h1>{t("Help & Support")}</h1>;
  if (!st.user) return <NeedLogin title="Help & Support" />;
  const send = () => {
    if (f.msg.trim().length < 10) return setErr("Please describe the problem (at least 10 characters).");
    setTickets([{ cat: f.cat, msg: f.msg.trim(), t: Date.now() }, ...tickets]);
    setF({ ...f, msg: "" }); setErr(""); st.toast(t("Ticket sent"));
  };
  return (
    <>
      <h1>{t("Help & Support")}</h1>
      <div className="card">
        <h2>{t("Contact support")}</h2>
        <select className="in" value={f.oid} onChange={(e) => setF({ ...f, oid: e.target.value })} aria-label="Order">
          <option value="">{t("No order")}</option>
          {st.orders.map((o) => <option key={o.id} value={o.id}>Order #{o.id}</option>)}
        </select>
        <select className="in" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} aria-label="Topic">
          {CATS.map((c) => <option key={c} value={c}>{t(c)}</option>)}
        </select>
        <textarea className="in" placeholder={t("Describe the problem")} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} aria-label="Message" />
        {err && <div className="err">{err}</div>}
        <button className="btn" onClick={send}>{t("Send")}</button>
      </div>
      <h2>{t("My tickets")}</h2>
      {!tickets.length && <div className="card m">{t("No tickets yet.")}</div>}
      {tickets.map((x) => (
        <div className="card" key={x.t}><div className="row sp"><b>{t(x.cat)}</b><span className="pill n">{t("Open")}</span></div><div>{x.msg}</div></div>
      ))}
    </>
  );
}
