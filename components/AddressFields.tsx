"use client";
import { LOCS, thanaList } from "@/lib/data";
import { useStore, type Address } from "@/lib/store";

/** District + thana + full address (+ optional phone), as in the prototype. */
export default function AddressFields({ v, onChange, phone = false }: { v: Address; onChange: (a: Address) => void; phone?: boolean }) {
  const { t } = useStore();
  const L = thanaList(v.dist);
  return (
    <>
      <span className="lb">{t("District")}</span>
      <select className="in" value={v.dist} onChange={(e) => onChange({ ...v, dist: e.target.value, thana: "" })} aria-label="District">
        {LOCS.map((d) => <option key={d}>{d}</option>)}
      </select>
      <span className="lb">{t("Thana")}</span>
      {L ? (
        <select className="in" value={v.thana} onChange={(e) => onChange({ ...v, thana: e.target.value })} aria-label="Thana">
          <option value="">{t("Select thana")}</option>
          {L.map((x) => <option key={x}>{x}</option>)}
        </select>
      ) : (
        <input className="in" placeholder={t("Thana / Upazila")} value={v.thana} onChange={(e) => onChange({ ...v, thana: e.target.value })} aria-label="Thana or upazila" />
      )}
      <textarea className="in" placeholder={t("House, road, area, postal code")} value={v.addr} onChange={(e) => onChange({ ...v, addr: e.target.value })} aria-label="Full address" />
      {phone && (
        <>
          <label className="lb" style={{ padding: 0 }}>Contact mobile for pickup (your login number by default)</label>
          <input className="in" type="tel" inputMode="numeric" value={v.ph} onChange={(e) => onChange({ ...v, ph: e.target.value })} aria-label="Contact mobile number" />
        </>
      )}
    </>
  );
}

export const addrError = (a: Address, needPhone = false) => {
  if (!a.thana.trim() || a.addr.trim().length < 5) return "Choose a thana and enter the full address.";
  if (needPhone && !/^01\d{9}$/.test(a.ph.trim())) return "Enter a valid 11-digit mobile number starting with 01.";
  return "";
};
