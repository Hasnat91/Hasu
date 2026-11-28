import Link from "next/link";

/** Numbered page links. `href(n)` builds the URL for page n, so filters stay in the URL. */
export default function Pagination({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  const nums: (number | "…")[] = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) nums.push(n);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  return (
    <div className="pager" role="navigation" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)} aria-label="Previous page">‹</Link> : <span className="dis">‹</span>}
      {nums.map((n, k) =>
        n === "…" ? <span key={"g" + k} className="gap">…</span>
          : <Link key={n} href={href(n)} className={n === page ? "on" : ""} aria-current={n === page ? "page" : undefined}>{n}</Link>
      )}
      {page < pages ? <Link href={href(page + 1)} aria-label="Next page">›</Link> : <span className="dis">›</span>}
    </div>
  );
}
