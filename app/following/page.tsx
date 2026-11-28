"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { NeedLogin } from "@/components/Shell";
import { FollowButton } from "@/components/SocialButtons";

export default function Following() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("Following")}</h1>;
  if (!st.user) return <NeedLogin title="Following" />;
  return (
    <>
      <h1>{t("Following")}</h1>
      {!st.follow.length && <div className="card m">{t("You are not following anyone yet.")}</div>}
      {st.follow.map((u) => (
        <div className="card row sp" key={u.slug}>
          <Link href={`/wardrobe/${u.slug}`} style={{ textDecoration: "none" }}><b>{u.name}</b><div className="m">{t("View wardrobe")}</div></Link>
          <FollowButton slug={u.slug} name={u.name} />
        </div>
      ))}
    </>
  );
}
