import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CFG, canBuy, money, off } from "@/lib/data";
import { getItem, itemReviews, relatedItems } from "@/lib/catalog";
import { T } from "@/lib/store";
import Gallery from "@/components/Gallery";
import { BuyRent, HeartShare } from "@/components/ItemActions";
import { Rail } from "@/components/ItemCard";
import { TrackView } from "@/components/RecentRail";
import { FollowButton, AskButton } from "@/components/SocialButtons";

type P = { params: Promise<{ id: string }> };
export const revalidate = 60;
// Pages are built on first visit and then cached (refreshed at most once a minute).
export async function generateStaticParams() { return []; }

const load = cache((id: string) => getItem(Number(id)));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = await load((await params).id);
  if (!i) return { title: "Item not found" };
  return {
    title: i.name,
    description: `${i.name} · ${i.cond} · size ${i.size}.${i.sell ? ` Buy for ${money(i.sell)}.` : ""}${i.rent ? ` Rent for ${money(i.rent)}.` : ""}`,
    openGraph: i.photos[0] ? { images: [i.photos[0]] } : undefined,
  };
}

export default async function ItemPage({ params }: P) {
  const i = await load((await params).id);
  if (!i) notFound();
  const buy = canBuy(i);
  const [rv, { more, similar }] = await Promise.all([itemReviews(i.id), relatedItems(i)]);
  const photos = i.photos.length ? i.photos : ["/items/placeholder.jpg"];

  return (
    <>
      <TrackView id={i.id} />
      <Gallery photos={photos} name={i.name} />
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
      {i.status === "sold" && <div className="card m">This item has been sold.</div>}
      {i.status === "pending_approval" && <div className="card m">This item is waiting for admin approval and cannot be ordered yet.</div>}
      {i.desc && <div className="card"><span className="lb"><T>Story &amp; details</T></span><div>{i.desc}</div></div>}
      {rv.length > 0 && (
        <div className="card">
          <span className="lb"><T>Reviews from buyers</T></span>
          {rv.map((r, k) => (
            <div key={k}><b>{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</b> <span className="m">{r.name}</span>{r.txt && <div>{r.txt}</div>}</div>
          ))}
        </div>
      )}
      <div className="card">
        <span className="lb"><T>Owner &amp; seller</T></span>
        <div className="row sp">
          <Link className="chip" style={{ border: 0, padding: 0, fontWeight: 600 }} href={`/wardrobe/${i.seller}`}>{i.sellerName}{i.sellerVerified ? " ✓" : ""}</Link>
          <FollowButton slug={i.seller} name={i.sellerName} />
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
