"use client";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { availItem, byId, type Item } from "@/lib/data";
import ItemCard from "./ItemCard";

/** "Recently viewed" rail on the home page (from this browser's history). */
export default function RecentRail() {
  const { recent, t, ready } = useStore();
  if (!ready) return null;
  const L = recent.map(byId).filter((x): x is Item => !!x && availItem(x)).slice(0, 8);
  if (!L.length) return null;
  return (
    <>
      <div className="row sp"><h2>{t("Recently viewed")}</h2></div>
      <div className="rail" tabIndex={0} aria-label="Recently viewed, swipe sideways">{L.map((i) => <ItemCard key={i.id} item={i} />)}</div>
    </>
  );
}

/** Put the item at the front of the recently viewed list. Rendered on the item page. */
export function TrackView({ id }: { id: number }) {
  const { set } = useStore();
  useEffect(() => { set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 10) })); }, [id, set]);
  return null;
}
