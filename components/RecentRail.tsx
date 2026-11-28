"use client";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useItems } from "@/lib/useItems";
import ItemCard from "./ItemCard";

/** "Recently viewed" rail on the home page (from this browser's history). */
export default function RecentRail() {
  const { recent, t, ready } = useStore();
  const items = useItems(ready ? recent.slice(0, 8) : []);
  const L = (items || []).filter((i) => i.status === "live");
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
