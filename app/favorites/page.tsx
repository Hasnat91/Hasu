"use client";
import { useStore } from "@/lib/store";
import { useItems } from "@/lib/useItems";
import { Cards } from "@/components/ItemCard";
import { NeedLogin } from "@/components/Shell";

export default function Favorites() {
  const st = useStore();
  const items = useItems(st.ready && st.user ? st.fav : []);
  if (!st.ready) return <h1>{st.t("Favorites")}</h1>;
  if (!st.user) return <NeedLogin title="Favorites" />;
  return (
    <>
      <h1>{st.t("Favorites")}</h1>
      {items === null ? <div className="card m">{st.t("Loading…")}</div>
        : items.length ? <Cards items={items} />
        : <div className="card m">{st.t("No favorites yet. Tap ♡ on any item to save it here.")}</div>}
    </>
  );
}
