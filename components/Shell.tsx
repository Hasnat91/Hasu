"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { PAGES } from "@/lib/data";
import { BellIcon, LogoIcon, SearchIcon } from "./Icons";

const ACCOUNT_PATHS = ["/account", "/profile", "/orders", "/rentals", "/balance", "/listings", "/dashboard", "/following", "/notifications", "/sales", "/favorites", "/support"];

export default function Shell({ children }: { children: React.ReactNode }) {
  const st = useStore();
  const { t } = st;
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  const wide = path.startsWith("/admin") || path.startsWith("/rider");
  const unread = st.notes.filter((n) => !n.read).length;
  const on = (...p: string[]) => (p.some((x) => (x === "/" ? path === "/" : path.startsWith(x))) ? "on" : "");
  const logout = () => { st.set(() => ({ user: null })); setMenu(false); router.push("/"); st.toast(t("Logged out")); };
  const mi = (h: string, label: string) => <Link className="mi" role="menuitem" href={h} key={h}>{t(label)}</Link>;

  return (
    <div className="app" style={wide ? { maxWidth: 900 } : undefined}>
      <header>
        <Link href="/" className="logo"><LogoIcon />ShareWardrobe</Link>
        <div className="ic">
          <button onClick={() => st.set((s) => ({ lang: s.lang === "bn" ? "en" : "bn" }))} aria-label="Language" style={{ fontSize: 13, fontWeight: 600 }}>{st.lang === "bn" ? "EN" : "বাং"}</button>
          <Link href="/browse" aria-label="Search" style={{ padding: 4, color: "var(--ink)" }}><SearchIcon /></Link>
          <Link href="/notifications" aria-label="Notifications" style={{ position: "relative", padding: 4, color: "var(--ink)" }}>
            <BellIcon />{unread > 0 && <span className="badge">{unread}</span>}
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <div className="foot">
        {Object.entries(PAGES).map(([k, p]) => <Link key={k} href={`/page/${k}`}>{t(p[0])}</Link>)}
      </div>
      {!wide && (
        <nav>
          <Link className={on("/")} href="/">{t("Home")}</Link>
          <Link className={on("/browse", "/item")} href="/browse">{t("Browse")}</Link>
          <Link className="sellb" href="/sell" aria-label="Sell"><span>+</span>{t("Sell")}</Link>
          <Link className={on("/cart", "/checkout")} href="/cart">{t("Cart")}{st.cart.length > 0 && <span className="badge">{st.cart.length}</span>}</Link>
          <button className={on(...ACCOUNT_PATHS) || (menu ? "on" : "")} onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}>{t("Account")}</button>
        </nav>
      )}
      {menu && (
        <div className="over m" onClick={() => setMenu(false)}>
          <div className="mwrap">
            <div className="pop" role="menu" aria-label="Account menu" onClick={(e) => e.stopPropagation()}>
              {!st.user ? (
                <>{mi("/login", "Log in")}{mi("/register", "Create account")}<hr />{mi("/rider", "Delivery partner login")}</>
              ) : (
                <>
                  <span className="lb">{t("Account")}</span>
                  {mi("/profile", "Profile")}{mi("/notifications", "Notifications")}{mi("/orders", "Orders")}{mi("/rentals", "Rentals")}{mi("/balance", "Wallet")}
                  <hr /><span className="lb">{t("Selling")}</span>
                  {mi("/dashboard", "Seller dashboard")}{mi("/listings", "My Listings")}{mi("/sales", "My sales")}{mi("/support", "Help & Support")}{mi("/following", "Following")}{mi("/favorites", "Favorites")}
                  <hr /><button className="mi out" role="menuitem" onClick={logout}>{t("Logout")}</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {st.toastMsg && <div className="toast" role="status">{st.toastMsg}</div>}
    </div>
  );
}

/** "Please log in first" block used by account pages. */
export function NeedLogin({ title }: { title: string }) {
  const { t } = useStore();
  return (
    <>
      <h1>{t(title)}</h1>
      <div className="card m">{t("Please log in first.")}</div>
      <Link className="btn" href="/login">{t("Log in")}</Link>
    </>
  );
}
