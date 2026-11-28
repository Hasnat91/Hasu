import { NextResponse } from "next/server";
import { itemsByIds } from "@/lib/catalog";

/** GET /api/items?ids=1,2,3 → the live data for those items (favorites, recently viewed). */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") || "").split(",").map(Number);
  const items = await itemsByIds(ids);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
