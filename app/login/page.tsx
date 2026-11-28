"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function Login() {
  const st = useStore();
  const { t } = st;
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const login = () => {
    const u = st.users.find((x) => x.phone === phone.trim() && x.pw === pw);
    if (!u) return setErr("Wrong phone number or password.");
    st.set(() => ({ user: { name: u.name, phone: u.phone, email: u.email } }));
    st.toast(t("Welcome back"));
    router.push("/");
  };
  return (
    <>
      <h1>{t("Log in")}</h1>
      <div className="m">{t("Your phone number is your ID.")}</div>
      <input className="in" type="tel" inputMode="numeric" placeholder={t("Phone (01XXXXXXXXX)")} value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Phone number" />
      <input className="in" type="password" placeholder={t("Password")} value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} aria-label="Password" />
      {err && <div className="err">{err}</div>}
      <button className="btn" onClick={login}>{t("Log in")}</button>
      <div className="row sp"><Link className="chip" href="/register">{t("Create account")}</Link><Link className="chip" href="/reset">{t("Forgot password?")}</Link></div>
      <Link className="chip" style={{ alignSelf: "flex-start" }} href="/rider">{t("Delivery partner login")}</Link>
      <div className="card"><span className="lb">Demo</span><div className="m">No real SMS is sent. OTP is always 1234. Demo user: 01700000001 / Demo1234. Real login with SMS OTP comes in step 2.</div></div>
    </>
  );
}
