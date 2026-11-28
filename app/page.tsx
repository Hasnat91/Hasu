import Link from "next/link";
import { BANNERS, CATS, HERO, TILE_COLORS } from "@/lib/data";
import { featuredItems } from "@/lib/catalog";
import { Rail } from "@/components/ItemCard";
import RecentRail from "@/components/RecentRail";
import { T } from "@/lib/store";

export const revalidate = 60; // refresh from the database at most once a minute

export default async function Home() {
  const F = await featuredItems();
  const tile = (c: string, k: number, big?: boolean) => (
    <Link key={c} href={`/browse?cat=${encodeURIComponent(c)}`} className="pic tile" style={{ background: TILE_COLORS[k % TILE_COLORS.length], fontSize: big ? 30 : 22 }}>
      <T>{c.toUpperCase()}</T>
    </Link>
  );
  return (
    <>
      <div className="hero" tabIndex={0} aria-label="Offers, swipe sideways">
        {HERO.map((x) => (
          <div key={x.id} className="sl" style={{ background: x.bg }}>
            <div className="tx"><b style={{ fontSize: 22 }}><T>{x.title}</T></b><span><T>{x.sub}</T></span></div>
          </div>
        ))}
      </div>
      {tile(CATS[0], 0, true)}
      <div className="grid">{CATS.slice(1).map((c, k) => tile(c, k + 1))}</div>
      {BANNERS.map((x) => (
        <Link key={x.id} href="/sell" className="bnr" style={{ background: x.bg, textDecoration: "none" }}>
          <div className="tx"><T>{x.title}</T></div>
        </Link>
      ))}
      <RecentRail />
      <Rail title="Featured" items={F} />
      {CATS.map((c) => <Rail key={c} title={`Featured · ${c}`} items={F.filter((i) => i.cat === c)} seeAll={`/browse?cat=${encodeURIComponent(c)}`} />)}
    </>
  );
}
