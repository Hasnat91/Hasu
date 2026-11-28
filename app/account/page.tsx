"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

const LINKS: [string, string][] = [["/profile", "Profile"], ["/notifications", "Notifications"], ["/orders", "Orders"], ["/rentals", "Rentals"], ["/balance", "Wallet"], ["/dashboard", "Seller dashboard"], ["/listings", "My Listings"], ["/sales", "My sales"], ["/support", "Help & Support"], ["/following", "Following"], ["/favorites", "Favorites"]];

export default function Account() {
  const st = useStore();
  const router = useRouter();
  const { t } = st;
  return (
    <>
      <h1>{t("Account")}</h1>
      {!st.user && <Link className="btn" href="/login">{t("Log in")}</Link>}
      <div className="card">
        {LINKS.map(([h, l]) => <Link key={h} className="chip" style={{ border: 0, textAlign: "left", padding: "12px 4px", borderRadius: 0, borderBottom: "1px solid var(--line)", justifyContent: "flex-start" }} href={h}>{t(l)}</Link>)}
        {st.user && <button className="chip" style={{ border: 0, textAlign: "left", padding: "12px 4px", color: "var(--pink)" }} onClick={() => { st.set(() => ({ user: null })); router.push("/"); }}>{t("Logout")}</button>}
      </div>
    </>
  );
}
