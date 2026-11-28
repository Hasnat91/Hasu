"use client";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { NeedLogin } from "@/components/Shell";

export default function Notifications() {
  const st = useStore();
  const { set, ready, user } = st;
  useEffect(() => {
    if (ready && user) { const id = setTimeout(() => set((s) => ({ notes: s.notes.map((n) => ({ ...n, read: true })) })), 1500); return () => clearTimeout(id); }
  }, [ready, user, set]);
  if (!st.ready) return <h1>{st.t("Notifications")}</h1>;
  if (!st.user) return <NeedLogin title="Notifications" />;
  return (
    <>
      <h1>{st.t("Notifications")}</h1>
      {!st.notes.length && <div className="card m">{st.t("No notifications yet.")}</div>}
      {st.notes.map((n, k) => (
        <div className="card" key={k} style={n.read ? undefined : { borderColor: "var(--pink)" }}>
          <div>{n.txt}</div>
          <span className="m">{new Date(n.t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      ))}
    </>
  );
}
