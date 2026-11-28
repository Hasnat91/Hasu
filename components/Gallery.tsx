"use client";
import { useState } from "react";
import ItemImage from "./ItemImage";

/** Big photo + thumbnail strip on the item page. Only the first big photo is loaded eagerly. */
export default function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [g, setG] = useState(0);
  return (
    <>
      <div className="gal" style={{ aspectRatio: "3/4", width: "100%", borderRadius: 18, overflow: "hidden" }}>
        <ItemImage src={photos[g]} alt={`${name} photo ${g + 1}`} height="100%" style={{ borderRadius: 0 }} sizes="(max-width: 480px) 100vw, 480px" priority={g === 0} />
      </div>
      <div className="thumbs">
        {photos.map((p, k) => (
          <button key={p} className={`th ${k === g ? "on" : ""}`} onClick={() => setG(k)} aria-label={`Photo ${k + 1}`}>
            <ItemImage src={p} alt="" height="100%" style={{ borderRadius: 0 }} sizes="76px" />
          </button>
        ))}
      </div>
    </>
  );
}
