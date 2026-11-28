"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function Reset() {
  const st = useStore();
  const { t } = st;
  const router = useRouter();
  const [r, setR] = useState({ phone: "", otp: "", pw: "" });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const send = () => {
    if (!st.users.some((x) => x.phone === r.phone.trim())) return setErr("No account with this phone number.");
    setErr(""); setSent(true); st.toast("Demo: OTP is 1234");
  };
  const reset = () => {
    if (r.otp.trim() !== "1234") return setErr("Wrong code. Demo OTP is 1234.");
    if (r.pw.length < 8) return setErr("Password must be at least 8 characters.");
    st.set((s) => ({ users: s.users.map((u) => (u.phone === r.phone.trim() ? { ...u, pw: r.pw } : u)) }));
    st.toast(t("Password changed. Please log in."));
    router.push("/login");
  };
  return (
    <>
      <h1>{t("Reset password")}</h1>
      <div className="m">{t("We send an OTP to your phone.")}</div>
      <input className="in" type="tel" inputMode="numeric" placeholder={t("Phone (01XXXXXXXXX)")} value={r.phone} onChange={(e) => setR({ ...r, phone: e.target.value })} aria-label="Phone" />
      {sent ? (
        <>
          <input className="in" inputMode="numeric" maxLength={4} placeholder={t("4-digit OTP")} value={r.otp} onChange={(e) => setR({ ...r, otp: e.target.value })} aria-label="OTP" />
          <input className="in" type="password" placeholder={t("New password (8+ characters)")} value={r.pw} onChange={(e) => setR({ ...r, pw: e.target.value })} aria-label="New password" />
          <button className="btn" onClick={reset}>{t("Set new password")}</button>
        </>
      ) : <button className="btn" onClick={send}>{t("Send OTP")}</button>}
      {err && <div className="err">{err}</div>}
      <Link className="chip" style={{ alignSelf: "flex-start" }} href="/login">{t("Back to log in")}</Link>
    </>
  );
}
