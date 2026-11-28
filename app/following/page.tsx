"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { ITEMS, sellerBySlug } from "@/lib/data";
import { NeedLogin } from "@/components/Shell";
import { FollowButton } from "@/components/SocialButtons";

export default function Following() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("Following")}</h1>;
  if (!st.user) return <NeedLogin title="Following" />;
  const L = st.follow.map(sellerBySlug).filter((x) => !!x);
  return (
    <>
      <h1>{t("Following")}</h1>
      {!L.length && <div className="card m">{t("You are not following anyone yet.")}</div>}
      {L.map((u) => (
        <div className="card row sp" key={u!.slug}>
          <Link href={`/wardrobe/${u!.slug}`} style={{ textDecoration: "none" }}><b>{u!.name}</b><div className="m">{ITEMS.filter((i) => i.seller === u!.slug && i.status === "live").length} items</div></Link>
          <FollowButton slug={u!.slug} />
        </div>
      ))}
    </>
  );
}
