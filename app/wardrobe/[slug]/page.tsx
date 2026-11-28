import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { getSeller, sellerItems } from "@/lib/catalog";
import { Cards } from "@/components/ItemCard";
import Pagination from "@/components/Pagination";
import { CopyLink, FollowButton } from "@/components/SocialButtons";
import { T } from "@/lib/store";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };
const load = cache((slug: string) => getSeller(slug));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const u = await load((await params).slug);
  return { title: u ? `${u.name}’s Wardrobe` : "Wardrobe not found" };
}

export default async function Wardrobe({ params, searchParams }: P) {
  const u = await load((await params).slug);
  if (!u) return <><h1><T>Wardrobe not found</T></h1><Link className="btn" href="/browse"><T>Browse items</T></Link></>;
  const { rows, page, pages, total } = await sellerItems(u.slug, Number((await searchParams).page) || 1);
  const rc = u.ratingCount || 0;
  return (
    <>
      <div className="card" style={{ alignItems: "center", textAlign: "center" }}>
        <div className="pic" style={{ width: 72, height: 72, borderRadius: 36, background: "var(--btn)", fontSize: 28 }}>{u.name.charAt(0)}</div>
        <h1>{u.name}’s Wardrobe</h1>
        {u.verified && <span className="pill">✓ <T>Verified Wardrobe</T></span>}
        <span className="m">sharewardrobebd.com/wardrobe/{u.slug}</span>
        <div className="row wrap" style={{ justifyContent: "center" }}>
          <span className="pill">{total} items</span>
          <span className="pill n">{u.followers} followers</span>
          {rc > 0 && <span className="pill n">★ {(u.ratingAvg || 0).toFixed(1)} · {rc} rating{rc > 1 ? "s" : ""}</span>}
        </div>
        <div className="row"><FollowButton slug={u.slug} name={u.name} /><CopyLink path={`/wardrobe/${u.slug}`} label="Copy wardrobe link" /></div>
      </div>
      {total ? <Cards items={rows} /> : <div className="card m"><T>No items yet.</T></div>}
      <Pagination page={page} pages={pages} href={(n) => `/wardrobe/${u.slug}${n > 1 ? `?page=${n}` : ""}`} />
    </>
  );
}
