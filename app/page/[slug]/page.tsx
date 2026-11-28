import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PAGES } from "@/lib/data";
import { T } from "@/lib/store";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(PAGES).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = PAGES[(await params).slug];
  return { title: p ? p[0] : "Page not found" };
}

export default async function StaticPage({ params }: P) {
  const k = (await params).slug, p = PAGES[k];
  if (!p) notFound();
  return (
    <>
      <h1><T>{p[0]}</T></h1>
      <div className="card"><div>{p[1]}</div></div>
      <div className="row wrap">
        {Object.keys(PAGES).filter((x) => x !== k).map((x) => <Link key={x} className="chip" href={`/page/${x}`}><T>{PAGES[x][0]}</T></Link>)}
      </div>
    </>
  );
}
