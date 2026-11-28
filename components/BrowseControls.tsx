"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { CAT_TYPES, CATS, COLORS, CONDS, SIZES, allTypes, type Filters } from "@/lib/data";
import { useStore } from "@/lib/store";

/** Search box, filter drawer, sort and category chips for /browse. Every change is written to the URL. */
export default function BrowseControls({ f }: { f: Filters }) {
  const { t } = useStore();
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [, start] = useTransition();
  const [q, setQ] = useState(f.q || "");
  const [drawer, setDrawer] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const update = (changes: Record<string, string>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) v ? p.set(k, v) : p.delete(k);
    p.delete("page"); // a new filter starts again at page 1
    const s = p.toString();
    start(() => router.replace(path + (s ? "?" + s : ""), { scroll: false }));
  };
  useEffect(() => setQ(f.q || ""), [f.q]);
  const onQ = (v: string) => {
    setQ(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ q: v.trim() }), 300);
  };

  const sizes = f.sizes || [];
  const active = !!(f.cat || f.type || f.color || f.cond || sizes.length || f.min || f.max);
  const sel = (k: keyof Filters, opts: string[], ph: string) => (
    <select className="in" value={(f[k] as string) || ""} onChange={(e) => update(k === "cat" ? { cat: e.target.value, type: "" } : { [k]: e.target.value })} aria-label={ph}>
      <option value="">{t(ph)}</option>
      {opts.map((o) => <option key={o} value={o}>{t(o)}</option>)}
    </select>
  );

  return (
    <>
      <div className="bar3">
        <input className="in" id="q" placeholder={t("Search items")} value={q} onChange={(e) => onQ(e.target.value)} aria-label="Search" />
        <button className="chip" onClick={() => setDrawer(true)}>{t("Filter")}{active ? " •" : ""}</button>
        <select className="in" value={f.sort || "new"} onChange={(e) => update({ sort: e.target.value === "new" ? "" : e.target.value })} aria-label="Sort">
          <option value="new">{t("Newest")}</option>
          <option value="low">{t("Price: low")}</option>
          <option value="high">{t("Price: high")}</option>
        </select>
      </div>
      {f.cat && (CAT_TYPES[f.cat] || []).length ? (
        <div className="trail" role="group" aria-label={`${f.cat} types`}>
          <button className="chip" onClick={() => update({ cat: "", type: "" })} aria-label="Back to all categories">‹ {t("Categories")}</button>
          <b className="catlb">{t(f.cat)}</b>
          <button className={`chip ${f.type ? "" : "on"}`} onClick={() => update({ type: "" })}>{t("All")}</button>
          {CAT_TYPES[f.cat].map((x) => (
            <button key={x} className={`chip ${f.type === x ? "on" : ""}`} aria-pressed={f.type === x} onClick={() => update({ type: x })}>{t(x)}</button>
          ))}
        </div>
      ) : (
        <div className="trail" role="group" aria-label="Categories">
          <button className={`chip ${f.cat ? "" : "on"}`} onClick={() => update({ cat: "" })}>{t("All")}</button>
          {CATS.map((c) => <button key={c} className={`chip ${f.cat === c ? "on" : ""}`} aria-pressed={f.cat === c} onClick={() => update({ cat: c, type: "" })}>{t(c)}</button>)}
        </div>
      )}
      {drawer && (
        <div className="over" onClick={() => setDrawer(false)}>
          <div className="dr" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Filters">
            <div className="row sp"><h2>{t("Filters")}</h2><button className="chip" onClick={() => setDrawer(false)}>{t("Close")}</button></div>
            <span className="lb">{t("Category")}</span>{sel("cat", [...CATS], "All Categories")}
            <span className="lb">{t("Item type")}</span>{sel("type", f.cat ? CAT_TYPES[f.cat] || [] : allTypes(), "All Types")}
            <span className="lb">{t("Color")}</span>{sel("color", COLORS, "All Colors")}
            <span className="lb">{t("Sizes")}</span>
            <div className="row wrap">
              {SIZES.map((z) => (
                <button key={z} className={`chip ${sizes.includes(z) ? "on" : ""}`}
                  onClick={() => update({ size: (sizes.includes(z) ? sizes.filter((x) => x !== z) : [...sizes, z]).join(",") })}>{t(z)}</button>
              ))}
            </div>
            <span className="lb">{t("Condition")}</span>{sel("cond", CONDS, "All Conditions")}
            <span className="lb">{t("Price range (TK)")}</span>
            <div className="row">
              <input className="in" type="number" inputMode="numeric" placeholder="0" defaultValue={f.min} onBlur={(e) => update({ min: e.target.value })} aria-label="Min price" />
              <input className="in" type="number" inputMode="numeric" placeholder="100000" defaultValue={f.max} onBlur={(e) => update({ max: e.target.value })} aria-label="Max price" />
            </div>
            <div className="row">
              <button className="btn o g" onClick={() => { setQ(""); start(() => router.replace(path, { scroll: false })); }}>{t("Clear")}</button>
              <button className="btn g" onClick={() => setDrawer(false)}>{t("Show results")}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
