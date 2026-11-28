import type { Metadata } from "next";
import { CAT_TYPES, type Filters } from "@/lib/data";
import { listItems } from "@/lib/catalog";
import { Cards } from "@/components/ItemCard";
import Pagination from "@/components/Pagination";
import BrowseControls from "@/components/BrowseControls";

export const metadata: Metadata = { title: "Marketplace" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

export default async function Browse({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const f: Filters = {
    q: one(sp.q), cat: one(sp.cat), type: one(sp.type), color: one(sp.color), cond: one(sp.cond),
    sizes: one(sp.size) ? one(sp.size).split(",") : [], min: one(sp.min), max: one(sp.max), sort: one(sp.sort) || "new",
  };
  if (f.type && (!f.cat || !(CAT_TYPES[f.cat] || []).includes(f.type))) f.type = "";
  const { rows, page, pages, total } = await listItems(f, Number(one(sp.page)) || 1);

  const href = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (k !== "page" && one(v)) p.set(k, one(v));
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return "/browse" + (s ? "?" + s : "");
  };

  return (
    <>
      <h1 className="sr">Marketplace</h1>
      <BrowseControls f={f} />
      <div className="m">{total} items{pages > 1 ? ` · page ${page} of ${pages}` : ""}</div>
      <div id="list"><Cards items={rows} /></div>
      <Pagination page={page} pages={pages} href={href} />
    </>
  );
}
