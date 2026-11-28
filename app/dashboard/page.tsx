"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { CFG, money } from "@/lib/data";
import { NeedLogin } from "@/components/Shell";
import { CopyLink } from "@/components/SocialButtons";

export default function Dashboard() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("Seller dashboard")}</h1>;
  if (!st.user) return <NeedLogin title="Seller dashboard" />;
  const slug = st.user.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "seller";
  const stat = (l: string, v: string | number) => <div className="card"><span className="lb">{t(l)}</span><b style={{ fontSize: 24 }}>{v}</b></div>;
  return (
    <>
      <h1>{t("Seller dashboard")}</h1>
      <div className="card">
        <span className="lb">{t("Your wardrobe link")}</span>
        <b>sharewardrobebd.com/wardrobe/{slug}</b>
        <div className="row"><CopyLink path={`/wardrobe/${slug}`} label="Copy link" /></div>
      </div>
      <div className="grid4">
        {stat("Wallet", money(0))}
        {stat("Live items", st.listings.filter((i) => i.status === "live").length)}
        {stat("Pending approval", st.listings.filter((i) => i.status === "pending_approval").length)}
        {stat("Followers", 0)}
      </div>
      <div className="row wrap">
        <Link className="chip" href="/listings">{t("My listings")}</Link>
        <Link className="chip" href="/sell">{t("List an item")}</Link>
        <Link className="chip" href="/balance">{t("Withdraw")}</Link>
      </div>
      <div className="m">Commission: {Math.round(CFG.commSale * 100)}% on sales, {Math.round(CFG.commRent * 100)}% on rent, taken when the order is delivered.</div>
      <div className="card">
        <b>{t("Verified Wardrobe badge")}</b>
        <span className="m">NID verified: {st.nid.f && st.nid.b ? "uploaded, waiting for check" : "not yet"} · inspection passes: 0 of 2</span>
      </div>
    </>
  );
}
