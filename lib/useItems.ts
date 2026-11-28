"use client";
import { useEffect, useState } from "react";
import type { Item } from "./data";

/** Fetch items by id from /api/items (keeps the given order). `null` while loading. */
export function useItems(ids: number[]) {
  const key = ids.join(",");
  const [items, setItems] = useState<Item[] | null>(null);
  useEffect(() => {
    if (!key) { setItems([]); return; }
    let live = true;
    fetch(`/api/items?ids=${key}`).then((r) => r.json()).then((d) => live && setItems(d.items || [])).catch(() => live && setItems([]));
    return () => { live = false; };
  }, [key]);
  return items;
}
