import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ITEMS, CFG, availItem, byId, canBuy, money, off, reviewsOf, sellerBySlug } from "@/lib/data";
import { T } from "@/lib/store";
import Gallery from "@/components/Gallery";
import { BuyRent, HeartShare } from "@/components/ItemActions";
import { Rail } from "@/components/ItemCard";
import { TrackView } from "@/components/RecentRail";
import { FollowButton, AskButton } from "@/components/SocialButtons";

type P = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return ITEMS.map((i) => ({ id: String(i.id) }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = byId((await params).id);
  if (!i) return { title: "Item not found" };
  return {
    title: i.name,
    description: `${i.name} · ${i.cond} · size ${i.size}. Buy for ${money(i.sell)} or rent for ${money(i.rent)}.`,
    openGraph: { images: [i.photos[0]] },
  };
}

export default async function ItemPage({ params }: P) {
  const i = byId((await params).id);
  if (!i) notFound();
  const sl = sellerBySlug(i.seller)!, rv = reviewsOf(i), buy = canBuy(i);
  const more = ITEMS.filter((x) => x.seller === i.seller && x.id !== i.id && availItem(x)).slice(0, 6);
  const similar = ITEMS.filter((x) => x.cat === i.cat && x.seller !== i.seller && x.id !== i.id && availItem(x))
    .sort((a, b) => Number(b.type === i.type) - Number(a.type === i.type)).slice(0, 6);

  return (
    <>
      <TrackView id={i.id} />
      <Gallery photos={i.photos} name={i.name} />
      <div className="row sp" style={{ marginTop: 14 }}>
        <span className="lb"><T>{i.cat}</T></span>
        <HeartShare item={i} big />
      </div>
      <h1>{i.name}</h1>
      {rv.length > 0 && <span className="m">★ {(rv.reduce((a, r) => a + r.stars, 0) / rv.length).toFixed(1)} ({rv.length})</span>}
      <div className="row wrap">
        <span className="pill">Condition: {i.cond}</span>
        <span className="pill n">Size {i.size}</span>
        <span className="pill n">Color {i.color}</span>
      </div>
      {i.status !== "live" && <div className="card m">This item is waiting for admin approval and cannot be ordered yet.</div>}
      {i.desc && <div className="card"><span className="lb"><T>Story &amp; details</T></span><div>{i.desc}</div></div>}
      {rv.length > 0 && (
        <div className="card">
          <span className="lb"><T>Reviews from buyers</T></span>
          {rv.slice(0, 5).map((r, k) => (
            <div key={k}><b>{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</b> <span className="m">{r.name}</span>{r.txt && <div>{r.txt}</div>}</div>
          ))}
        </div>
      )}
      <div className="card">
        <span className="lb"><T>Owner &amp; seller</T></span>
        <div className="row sp">
          <Link className="chip" style={{ border: 0, padding: 0, fontWeight: 600 }} href={`/wardrobe/${sl.slug}`}>{sl.name}{sl.verified ? " ✓" : ""}</Link>
          <FollowButton slug={sl.slug} />
        </div>
      </div>
      <div className="grid">
        {buy && (
          <div className="card">
            <span className="lb"><T>Buy for</T></span><s>{money(i.orig)}</s>
            <b style={{ fontSize: 26, color: "var(--pink)" }}>{money(i.sell)}</b>
            <span className="pill">{off(i)}% off</span>
          </div>
        )}
        {i.rent > 0 && (
          <div className="card">
            <span className="lb">Rent for {CFG.rentDays} days</span>
            <b style={{ fontSize: 26, color: "var(--ok)" }}>{money(i.rent)}</b>
          </div>
        )}
      </div>
      <BuyRent item={i} />
      <AskButton itemName={i.name} />
      <div className="m" style={{ textAlign: "center" }}><T>Availability may change at checkout</T></div>
      <Rail title="More from this seller" items={more} />
      <Rail title="Similar items" items={similar} />
    </>
  );
}
