import Link from "next/link";
import { avg, canBuy, money, off, sellerBySlug, sellerReviews, type Item } from "@/lib/data";
import { T } from "@/lib/store";
import ItemImage from "./ItemImage";
import { BuyRent, HeartShare } from "./ItemActions";

export default function ItemCard({ item: i, priority = false }: { item: Item; priority?: boolean }) {
  const buy = canBuy(i), rent = i.rent > 0, s = sellerBySlug(i.seller), rv = sellerReviews(i.seller);
  return (
    <Link href={`/item/${i.id}`} className="card pc">
      <div className="pcimg">
        <ItemImage src={i.photos[0]} alt={i.name} height={230} priority={priority} />
        <div className="bdgs">
          {i.cond && <span className="bdg g"><T>{i.cond}</T></span>}
          {buy && i.orig > i.sell && <span className="bdg r">{off(i)}% OFF</span>}
          {!buy && rent && <span className="bdg p"><T>Rent only</T></span>}
        </div>
      </div>
      <div className="row sp" style={{ marginTop: 6 }}>
        <span className="lb" style={{ padding: 0 }}><T>{i.cat}</T></span>
        <HeartShare item={i} />
      </div>
      <b>{i.name}</b>
      <span className="sl2">{s?.name || "Seller"}{rv.length ? <> · <b>★ {avg(rv).toFixed(1)}</b></> : null}</span>
      <div className="pr2">
        {buy && i.orig > i.sell && <div><span className="k"><T>PURCHASE</T></span><s className="was">{money(i.orig)}</s></div>}
        {buy && <div><span className="k"><T>BUY</T></span><b>{money(i.sell)}</b></div>}
        {rent && <div><span className="k"><T>RENT</T></span><b>{money(i.rent)}</b></div>}
      </div>
      <BuyRent item={i} card />
    </Link>
  );
}

export function Cards({ items }: { items: Item[] }) {
  if (!items.length) return <div className="card m"><T>No items match these filters.</T></div>;
  return <div className="grid">{items.map((i, k) => <ItemCard key={i.id} item={i} priority={k < 2} />)}</div>;
}

export function Rail({ title, items, seeAll }: { title: string; items: Item[]; seeAll?: string }) {
  if (!items.length) return null;
  return (
    <>
      <div className="row sp">
        <h2>{title}</h2>
        {seeAll && <Link className="chip" href={seeAll}><T>See all</T></Link>}
      </div>
      <div className="rail" tabIndex={0} aria-label={`${title}, swipe sideways`}>
        {items.map((i) => <ItemCard key={i.id} item={i} />)}
      </div>
    </>
  );
}
