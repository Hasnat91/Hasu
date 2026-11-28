"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useStore, type Address } from "@/lib/store";
import { CATS, CAT_TYPES, CFG, COLORS, CONDS, SIZES, money, suggestedPrices } from "@/lib/data";
import AddressFields, { addrError } from "@/components/AddressFields";
import { NeedLogin } from "@/components/Shell";

type Offer = "sell" | "rent" | "both";

export default function Sell() {
  const st = useStore();
  const { t } = st;
  const router = useRouter();
  const [photos, setPhotos] = useState<string[]>([]);
  const [video, setVideo] = useState<string>("");
  const [f, setF] = useState({ name: "", cat: "", type: "", color: "", cond: "", desc: "", orig: "", sell: "", rent: "" });
  const [sizes, setSizes] = useState<string[]>([]);
  const [offer, setOffer] = useState<Offer>("both");
  const [a, setA] = useState<Address>({ dist: "Dhaka City", thana: "", addr: "", ph: "" });
  const [err, setErr] = useState<Record<string, string>>({});

  if (!st.ready) return <h1>{t("List an item")}</h1>;
  if (!st.user) return <NeedLogin title="List an item" />;

  const sug = suggestedPrices(Number(f.orig) || 0, f.cond);
  const chips = (lab: string, k: "cat" | "type" | "color" | "cond", L: string[]) => (
    <div>
      <span className="lb" style={{ padding: 0 }}>{t(lab)}:</span>
      <div className="row wrap" style={{ marginTop: 6 }}>
        {L.map((o) => (
          <button key={o} className={`chip ${f[k] === o ? "on" : ""}`} aria-pressed={f[k] === o}
            onClick={() => setF({ ...f, [k]: o, ...(k === "cat" ? { type: "" } : {}) })}>{t(o)}</button>
        ))}
      </div>
    </div>
  );
  const fld = (k: keyof typeof f, ph: string, num = false) => (
    <input className="in" type={num ? "number" : "text"} inputMode={num ? "numeric" : undefined} placeholder={t(ph)} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-label={ph} />
  );
  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const add = [...files].filter((x) => x.type.startsWith("image/")).map((x) => URL.createObjectURL(x));
    setPhotos((p) => [...p, ...add].slice(0, 6));
  };
  // Sizes: everything between the smallest and largest numeric pick is included (as in the prototype).
  const pickSize = (z: string) => {
    if (z === "Free Size") return setSizes(sizes.includes(z) ? [] : [z]);
    const nums = sizes.filter((x) => x !== "Free Size");
    const next = nums.includes(z) ? nums.filter((x) => x !== z) : [...nums, z];
    if (!next.length) return setSizes([]);
    const n = next.map(Number), lo = Math.min(...n), hi = Math.max(...n);
    setSizes(nums.includes(z) ? next : SIZES.slice(1).filter((x) => +x >= lo && +x <= hi));
  };
  const sizeLabel = sizes.includes("Free Size") ? "Free Size" : sizes.length > 1 ? `${sizes[0]} - ${sizes[sizes.length - 1]}` : sizes.join("");

  const submit = () => {
    const e: Record<string, string> = {};
    if (photos.length < 3) e.ph = "Add at least 3 photos.";
    const orig = Number(f.orig), sell = offer !== "rent" ? Number(f.sell || sug.sell) : 0, rent = offer !== "sell" ? Number(f.rent || sug.rent) : 0;
    if (!f.name.trim() || !f.cat || !f.type || !sizes.length || !f.color || !f.cond) e.sell = "Please fill in name, category, type, size, colour and condition.";
    else if (!(orig > 0)) e.sell = "Enter the original purchase price.";
    else if (offer !== "rent" && !(sell > 0)) e.sell = "Enter a sell price.";
    else if (offer !== "sell" && !(rent > 0)) e.sell = "Enter a rent price.";
    const addr = { ...a, ph: a.ph || st.user!.phone };
    if (!st.address) { const ae = addrError(addr, true); if (ae) e.addr = ae; }
    setErr(e);
    if (Object.keys(e).length) return;
    st.set((s) => ({
      listings: [{ id: Date.now(), name: f.name.trim(), cat: f.cat, type: f.type, sizes, color: f.color, cond: f.cond, desc: f.desc, orig, sell, rent, status: "pending_approval", t: Date.now(), photos }, ...s.listings],
      address: s.address || addr,
    }));
    st.toast(t("Submitted for approval"));
    router.push("/listings");
  };

  return (
    <>
      <h1>{t("List an item")}</h1>
      <div className="card">
        <h2>1. {t("Photos and video")}</h2>
        <div className="phg">
          {photos.map((p, k) => (
            <div className="ph" key={p}>
              <Image src={p} alt={`Photo ${k + 1}`} fill unoptimized style={{ objectFit: "cover" }} />
              <button className="phx" onClick={() => setPhotos(photos.filter((_, j) => j !== k))} aria-label={`Remove photo ${k + 1}`}>✕</button>
              {k === 0 ? <span className="cv on">{t("Cover")}</span> : <button className="cv" onClick={() => setPhotos([p, ...photos.filter((_, j) => j !== k)])}>{t("Set as cover")}</button>}
            </div>
          ))}
          {Array.from({ length: Math.max(0, (photos.length < 3 ? 3 : Math.min(6, photos.length + 1)) - photos.length) }, (_, j) => {
            const k = photos.length + j;
            return (
              <label className="ph add" key={"add" + k} aria-label="Add photo">
                <span>+</span><small>{k < 3 ? `Photo ${k + 1}` : "Add"}</small>
                <input type="file" accept="image/*" multiple className="phin" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} aria-label="Choose photos, you can select several at once" />
              </label>
            );
          })}
        </div>
        <div className="m">{photos.length}/6 photos. At least 3 needed. The Cover photo is the thumbnail buyers see on cards.</div>
        {err.ph && <div className="err">{err.ph}</div>}
        {video ? (
          <div className="row sp"><span className="m">Video added</span><button className="chip" onClick={() => setVideo("")}>{t("Remove video")}</button></div>
        ) : (
          <label className="chip" style={{ alignSelf: "flex-start", cursor: "pointer" }}>+ {t("Add a video (optional)")}
            <input type="file" accept="video/*" hidden onChange={(e) => { const x = e.target.files?.[0]; if (x) setVideo(URL.createObjectURL(x)); }} />
          </label>
        )}
      </div>
      <div className="card">
        <h2>2. {t("What is it?")}</h2>
        {fld("name", "Item name")}
        {chips("Category", "cat", [...CATS])}
        {f.cat ? chips("Type", "type", CAT_TYPES[f.cat] || []) : <div className="m">{t("Type: choose a category first")}</div>}
      </div>
      <div className="card">
        <h2>3. {t("Details")}</h2>
        <span className="lb">Size: pick one or more. Sizes between your smallest and largest pick are included</span>
        <div className="row wrap">{SIZES.map((z) => <button key={z} className={`chip ${sizes.includes(z) ? "on" : ""}`} onClick={() => pickSize(z)}>{t(z)}</button>)}</div>
        {sizes.length > 0 && <div className="m">Selected: {sizeLabel}</div>}
        {chips("Color", "color", COLORS)}
        {chips("Condition", "cond", CONDS)}
        <div className="m">{t("Condition is checked at pickup.")}</div>
        <textarea className="in" placeholder={t("Item details: fabric, fit, how often worn, any flaws")} value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} aria-label="Item details" />
      </div>
      <div className="card">
        <h2>4. {t("Price")}</h2>
        <div className="row">{(["sell", "rent", "both"] as Offer[]).map((o) => <button key={o} className={`chip ${offer === o ? "on" : ""}`} onClick={() => setOffer(o)}>{t(o === "sell" ? "Sell only" : o === "rent" ? "Rent only" : "Both")}</button>)}</div>
        <span className="lb">{t("Original purchase price (TK)")}</span>
        {fld("orig", "Original purchase price (TK)", true)}
        <div className="card">
          {!(Number(f.orig) > 0) ? <div className="m">{t("Enter the original purchase price to see suggested prices.")}</div> : (
            <>
              {offer !== "rent" && (sug.sellPct ? (
                <div className="row sp"><span className="m">Suggested sell price, {sug.sellPct}% of purchase price: <b>{money(sug.sell)}</b></span><button className="chip" onClick={() => setF({ ...f, sell: String(sug.sell) })}>{t("Use")}</button></div>
              ) : <div className="m">{t("Choose a condition to see the suggested sell price.")}</div>)}
              {offer !== "sell" && (
                <div className="row sp"><span className="m">Suggested rent for 3 days, {money(CFG.rentPer1000)} per ৳1,000: <b>{money(sug.rent)}</b></span><button className="chip" onClick={() => setF({ ...f, rent: String(sug.rent) })}>{t("Use")}</button></div>
              )}
            </>
          )}
        </div>
        <div className="row">
          {offer !== "rent" && <div style={{ flex: 1 }}><span className="lb" style={{ padding: 0 }}>{t("Sell price (TK)")}</span>{fld("sell", sug.sell ? String(sug.sell) : "Sell price (TK)", true)}</div>}
          {offer !== "sell" && <div style={{ flex: 1 }}><span className="lb" style={{ padding: 0 }}>{t("Rent, 3 days (TK)")}</span>{fld("rent", sug.rent ? String(sug.rent) : "Rent price, 3 days (TK)", true)}</div>}
        </div>
        <div className="m">Empty price boxes use the suggested price.</div>
        <div className="m">Commission: {CFG.commSale * 100}% on sale, {CFG.commRent * 100}% on rent. Goes live after admin approval.</div>
      </div>
      {!st.address && (
        <div className="card">
          <h2>5. {t("Pickup address")}</h2>
          <div className="m">Where our delivery partner collects this item when it sells. You only add this once.</div>
          <AddressFields v={{ ...a, ph: a.ph || st.user.phone }} onChange={setA} phone />
          {err.addr && <div className="err">{err.addr}</div>}
        </div>
      )}
      {err.sell && <div className="err">{err.sell}</div>}
      <button className="btn" onClick={submit}>{t("Submit for approval")}</button>
    </>
  );
}
