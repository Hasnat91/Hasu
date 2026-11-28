import "server-only";
// Catalogue reads. Uses Supabase when its keys are set, otherwise the demo data in lib/data.ts,
// so the site keeps working before the database is connected.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  ITEMS, PAGE_SIZE, REVIEWS, SELLERS, availItem, filterItems, paginate,
  type Filters, type Item, type Review, type Seller,
} from "./data";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const usingDatabase = !!(URL && KEY);

let client: SupabaseClient | null = null;
function db() {
  if (!client) client = createClient(URL!, KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

// ---------- row → Item ----------
const SELECT =
  "id,name,category,type,sizes,color,condition,original_price,sell_price,rent_price,status,featured,description,photos,created_at," +
  "seller:profiles!inner(slug,name,verified,rating_avg,rating_count),bookings(start_date)";

type Row = {
  id: number; name: string; category: string; type: string; sizes: string[]; color: string; condition: string;
  original_price: number; sell_price: number; rent_price: number; status: Item["status"]; featured: boolean;
  description: string; photos: string[];
  seller: { slug: string; name: string; verified: boolean; rating_avg: number; rating_count: number };
  bookings: { start_date: string }[] | null;
};

/** Today's date in Bangladesh as YYYY-MM-DD. */
const dhakaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

function photoUrl(p: string) {
  if (/^https?:\/\//.test(p) || p.startsWith("/")) return p;
  return `${URL}/storage/v1/object/public/items/${p}`;
}

function sizeLabel(zs: string[]) {
  if (zs.includes("Free Size")) return "Free Size";
  const n = zs.map(Number).filter((x) => !isNaN(x)).sort((a, b) => a - b);
  if (!n.length) return zs.join(", ");
  return n.length > 1 ? `${n[0]} - ${n[n.length - 1]}` : String(n[0]);
}

function toItem(r: Row): Item {
  const today = Date.parse(dhakaToday());
  return {
    id: r.id, name: r.name, cat: r.category, type: r.type, sizes: r.sizes, size: sizeLabel(r.sizes),
    color: r.color, cond: r.condition, orig: r.original_price, sell: r.sell_price, rent: r.rent_price,
    status: r.status, feat: r.featured, desc: r.description, photos: (r.photos || []).map(photoUrl),
    booked: (r.bookings || []).map((b) => Math.round((Date.parse(b.start_date) - today) / 864e5)),
    seller: r.seller.slug, sellerName: r.seller.name, sellerVerified: r.seller.verified,
    sellerRating: { avg: Number(r.seller.rating_avg) || 0, count: r.seller.rating_count || 0 },
  };
}

function fail(what: string, error: { message: string }): never {
  throw new Error(`Database error (${what}): ${error.message}`);
}

/** Make free text safe inside a PostgREST or() filter. */
const clean = (s: string) => s.replace(/[%_,().*"\\:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

// ---------- public API ----------
export async function listItems(f: Filters, page: number, size = PAGE_SIZE) {
  if (!usingDatabase) return paginate(filterItems(f), page, size);

  const build = () => {
    let q = db().from("items").select(SELECT, { count: "exact" }).eq("status", "live");
    const s = clean(f.q || "");
    if (s) q = q.or(`name.ilike."%${s}%",category.ilike."%${s}%",type.ilike."%${s}%"`);
    if (f.cat) q = q.eq("category", f.cat);
    if (f.type) q = q.eq("type", f.type);
    if (f.color) q = q.eq("color", f.color);
    if (f.cond) q = q.eq("condition", f.cond);
    if (f.sizes?.length) q = q.overlaps("sizes", f.sizes);
    if (f.min && !isNaN(+f.min)) q = q.gte("sell_price", +f.min);
    if (f.max && !isNaN(+f.max)) q = q.lte("sell_price", +f.max);
    if (f.sort === "low") q = q.order("sell_price", { ascending: true }).order("id", { ascending: false });
    else if (f.sort === "high") q = q.order("sell_price", { ascending: false }).order("id", { ascending: false });
    else q = q.order("created_at", { ascending: false }).order("id", { ascending: false });
    return q;
  };

  let p = Math.max(1, page || 1);
  let { data, count, error } = await build().range((p - 1) * size, p * size - 1);
  if (error && error.code === "PGRST103") {
    // Page number past the end (e.g. an old link): show the last page instead.
    const head = await build().range(0, 0);
    p = Math.max(1, Math.ceil((head.count || 0) / size));
    ({ data, count, error } = await build().range((p - 1) * size, p * size - 1));
  }
  if (error) fail("list items", error);
  const total = count || 0;
  return { rows: (data as unknown as Row[]).map(toItem), page: p, pages: Math.max(1, Math.ceil(total / size)), total };
}

export async function getItem(id: number): Promise<Item | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  if (!usingDatabase) return ITEMS.find((i) => i.id === id) || null;
  const { data, error } = await db().from("items").select(SELECT).eq("id", id).maybeSingle();
  if (error) fail("get item", error);
  return data ? toItem(data as unknown as Row) : null;
}

export async function itemsByIds(ids: number[]): Promise<Item[]> {
  const clean = [...new Set(ids.filter((x) => Number.isInteger(x) && x > 0))].slice(0, 50);
  if (!clean.length) return [];
  if (!usingDatabase) return clean.map((id) => ITEMS.find((i) => i.id === id)).filter((x): x is Item => !!x);
  const { data, error } = await db().from("items").select(SELECT).in("id", clean);
  if (error) fail("items by id", error);
  const by = new Map((data as unknown as Row[]).map((r) => [r.id, toItem(r)]));
  return clean.map((id) => by.get(id)).filter((x): x is Item => !!x);
}

export async function featuredItems(limit = 40): Promise<Item[]> {
  if (!usingDatabase) return ITEMS.filter((i) => availItem(i) && i.feat);
  const { data, error } = await db().from("items").select(SELECT).eq("status", "live").eq("featured", true)
    .order("created_at", { ascending: false }).limit(limit);
  if (error) fail("featured", error);
  return (data as unknown as Row[]).map(toItem);
}

export async function getSeller(slug: string): Promise<Seller | null> {
  if (!usingDatabase) return SELLERS.find((s) => s.slug === slug) || null;
  const { data, error } = await db().from("profiles").select("slug,name,verified,followers,rating_avg,rating_count").eq("slug", slug).maybeSingle();
  if (error) fail("get seller", error);
  return data ? { slug: data.slug, name: data.name, verified: data.verified, followers: data.followers, ratingAvg: Number(data.rating_avg), ratingCount: data.rating_count } : null;
}

export async function sellerItems(slug: string, page: number, size = PAGE_SIZE) {
  if (!usingDatabase) return paginate(ITEMS.filter((i) => i.seller === slug && availItem(i)).sort((a, b) => b.id - a.id), page, size);
  const build = () => db().from("items").select(SELECT, { count: "exact" }).eq("status", "live").eq("seller.slug", slug)
    .order("created_at", { ascending: false }).order("id", { ascending: false });
  let p = Math.max(1, page || 1);
  let { data, count, error } = await build().range((p - 1) * size, p * size - 1);
  if (error && error.code === "PGRST103") {
    const head = await build().range(0, 0);
    p = Math.max(1, Math.ceil((head.count || 0) / size));
    ({ data, count, error } = await build().range((p - 1) * size, p * size - 1));
  }
  if (error) fail("seller items", error);
  const total = count || 0;
  return { rows: (data as unknown as Row[]).map(toItem), page: p, pages: Math.max(1, Math.ceil(total / size)), total };
}

/** "More from this seller" and "Similar items" rails on the item page. */
export async function relatedItems(i: Item) {
  if (!usingDatabase) {
    const live = ITEMS.filter((x) => availItem(x) && x.id !== i.id);
    return {
      more: live.filter((x) => x.seller === i.seller).slice(0, 6),
      similar: live.filter((x) => x.cat === i.cat && x.seller !== i.seller)
        .sort((a, b) => Number(b.type === i.type) - Number(a.type === i.type)).slice(0, 6),
    };
  }
  const base = () => db().from("items").select(SELECT).eq("status", "live").neq("id", i.id).order("created_at", { ascending: false });
  const [m, s] = await Promise.all([
    base().eq("seller.slug", i.seller).limit(6),
    base().eq("category", i.cat).neq("seller.slug", i.seller).limit(12),
  ]);
  if (m.error) fail("more from seller", m.error);
  if (s.error) fail("similar items", s.error);
  return {
    more: (m.data as unknown as Row[]).map(toItem),
    similar: (s.data as unknown as Row[]).map(toItem)
      .sort((a, b) => Number(b.type === i.type) - Number(a.type === i.type)).slice(0, 6),
  };
}

export async function itemReviews(itemId: number): Promise<Review[]> {
  if (!usingDatabase) return REVIEWS.filter((r) => r.itemId === itemId);
  const { data, error } = await db().from("reviews").select("item_id,stars,body,buyer_name").eq("item_id", itemId)
    .order("created_at", { ascending: false }).limit(5);
  if (error) fail("reviews", error);
  return (data || []).map((r) => ({ itemId: r.item_id, seller: "", stars: r.stars, txt: r.body, name: r.buyer_name }));
}
