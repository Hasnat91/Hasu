"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function Register() {
  const st = useStore();
  const { t } = st;
  const router = useRouter();
  const [r, setR] = useState({ name: "", phone: "", email: "", pw: "", pw2: "", otp: "" });
  const [agree, setAgree] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const f = (k: keyof typeof r, ph: string, type = "text", extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input className="in" type={type} placeholder={t(ph)} value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} aria-label={ph} {...extra} />
  );
  const send = () => {
    const p = r.phone.trim();
    let m = "";
    if (!agree) m = "Please agree to the Terms & Conditions and Privacy Policy.";
    else if (r.name.trim().length < 2) m = "Please enter your name.";
    else if (!/^01\d{9}$/.test(p)) m = "Enter a valid 11-digit mobile number starting with 01.";
    else if (st.users.some((u) => u.phone === p)) m = "This phone number already has an account.";
    else if (r.pw.length < 8) m = "Password must be at least 8 characters.";
    else if (r.pw !== r.pw2) m = "Passwords do not match.";
    setErr(m);
    if (!m) { setSent(true); st.toast("Demo: OTP is 1234"); }
  };
  const verify = () => {
    if (r.otp.trim() !== "1234") return setErr("Wrong code. Demo OTP is 1234.");
    const u = { name: r.name.trim(), phone: r.phone.trim(), email: r.email.trim(), pw: r.pw };
    st.set((s) => ({ users: [...s.users, u], user: { name: u.name, phone: u.phone, email: u.email } }));
    st.notify(`Welcome to ShareWardrobe, ${u.name}! Open your Wardrobe and list your first item.`);
    router.push("/");
  };
  return (
    <>
      <h1>{t("Create account")}</h1>
      <div className="m">{t("Your phone number becomes your user ID.")}</div>
      {f("name", "Full name")}{f("phone", "Phone (01XXXXXXXXX)", "tel", { inputMode: "numeric" })}{f("email", "Email (optional)", "email")}
      {f("pw", "Password (8+ characters)", "password")}{f("pw2", "Confirm password", "password")}
      <div className="chk" role="checkbox" aria-checked={agree} tabIndex={0} onClick={() => setAgree(!agree)} onKeyDown={(e) => e.key === " " && setAgree(!agree)}>
        <i className={agree ? "on" : ""}>{agree ? "✓" : ""}</i>
        <span>I agree to the <Link href="/page/terms" style={{ color: "var(--pink)" }} onClick={(e) => e.stopPropagation()}>Terms &amp; Conditions</Link> and <Link href="/page/privacy" style={{ color: "var(--pink)" }} onClick={(e) => e.stopPropagation()}>Privacy Policy</Link></span>
      </div>
      {sent ? (<>{f("otp", "4-digit OTP", "text", { inputMode: "numeric", maxLength: 4 })}<button className="btn" onClick={verify}>{t("Verify and create account")}</button></>)
        : <button className="btn" onClick={send}>{t("Send OTP")}</button>}
      {err && <div className="err">{err}</div>}
      <Link className="chip" style={{ alignSelf: "flex-start" }} href="/login">{t("I already have an account")}</Link>
    </>
  );
}
