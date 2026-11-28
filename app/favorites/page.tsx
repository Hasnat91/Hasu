"use client";
import { useStore } from "@/lib/store";
import { byId, type Item } from "@/lib/data";
import { Cards } from "@/components/ItemCard";
import { NeedLogin } from "@/components/Shell";

export default function Favorites() {
  const st = useStore();
  if (!st.ready) return <h1>{st.t("Favorites")}</h1>;
  if (!st.user) return <NeedLogin title="Favorites" />;
  const L = st.fav.map(byId).filter((x): x is Item => !!x);
  return (<><h1>{st.t("Favorites")}</h1>{L.length ? <Cards items={L} /> : <div className="card m">{st.t("No favorites yet. Tap ♡ on any item to save it here.")}</div>}</>);
}
