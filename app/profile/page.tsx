"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore, type Address } from "@/lib/store";
import AddressFields, { addrError } from "@/components/AddressFields";
import { NeedLogin } from "@/components/Shell";

export default function Profile() {
  const st = useStore();
  const { t } = st;
  const router = useRouter();
  const [a, setA] = useState<Address>({ dist: "Dhaka City", thana: "", addr: "", ph: "" });
  const [err, setErr] = useState("");
  const [del, setDel] = useState<null | string>(null);
  useEffect(() => { if (st.address) setA(st.address); }, [st.address]);
  if (!st.ready) return <h1>{t("Profile")}</h1>;
  if (!st.user) return <NeedLogin title="Profile" />;
  const u = st.user;
  const save = () => {
    const full = { ...a, ph: a.ph || u.phone };
    const e = addrError(full, true);
    setErr(e);
    if (!e) { st.set(() => ({ address: full })); st.toast(t("Address saved")); }
  };
  const n = st.nid;
  return (
    <>
      <h1>{t("Profile")}</h1>
      <div className="card"><b>{u.name}</b><span className="m">User ID: {u.phone}</span>{u.email && <span className="m">{u.email}</span>}</div>
      <div className="card">
        <h2>{t("Pickup address")}</h2>
        <div className="m">Where our delivery partner collects your items.</div>
        <AddressFields v={{ ...a, ph: a.ph || u.phone }} onChange={setA} phone />
        {err && <div className="err">{err}</div>}
        <button className="btn" onClick={save}>{t("Save address")}</button>
      </div>
      <div className="card">
        <h2>{t("NID verification")}</h2>
        <div className="m">Needed only for renting. We check it by hand at inspection.</div>
        <div className="row">
          <button className={`chip ${n.f ? "on" : ""}`} onClick={() => st.set((s) => ({ nid: { ...s.nid, f: true } }))}>{t(n.f ? "Front added" : "Add NID front")}</button>
          <button className={`chip ${n.b ? "on" : ""}`} onClick={() => st.set((s) => ({ nid: { ...s.nid, b: true } }))}>{t(n.b ? "Back added" : "Add NID back")}</button>
        </div>
        {n.f && n.b && <span className="pill n">Uploaded, pending manual check</span>}
        <div className="m">Demo: real photo upload comes in step 2 with secure storage.</div>
      </div>
      <div className="card">
        <h2>{t("Your data")}</h2>
        <div className="m">Copy everything we hold about you, or close your account.</div>
        <button className="chip" style={{ alignSelf: "flex-start" }} onClick={async () => {
          const d = { profile: u, address: st.address, orders: st.orders, listings: st.listings.map((l) => ({ ...l, photos: [] })) };
          try { await navigator.clipboard.writeText(JSON.stringify(d, null, 2)); st.toast(t("Copied")); } catch {}
        }}>{t("Copy my data")}</button>
        {del === null ? (
          <button className="chip" style={{ color: "var(--pink)", alignSelf: "flex-start" }} onClick={() => setDel("")}>{t("Delete my account")}</button>
        ) : (
          <div className="card" style={{ borderColor: "var(--pink)" }}>
            <b>{t("Delete my account")}</b>
            <div className="m">Your listings are removed and you can no longer log in. Order and payment records are kept as required by law.</div>
            <input className="in" placeholder="Type DELETE" value={del} onChange={(e) => setDel(e.target.value)} aria-label="Type DELETE" />
            <button className="btn" disabled={del !== "DELETE"} onClick={() => {
              st.set((s) => ({ users: s.users.filter((x) => x.phone !== u.phone), user: null, listings: [], address: null }));
              router.push("/");
            }}>{t("Delete my account for good")}</button>
            <button className="chip" onClick={() => setDel(null)}>{t("Cancel")}</button>
          </div>
        )}
      </div>
    </>
  );
}
