"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export function FollowButton({ slug, name }: { slug: string; name: string }) {
  const st = useStore();
  const router = useRouter();
  const on = st.follow.some((x) => x.slug === slug);
  return (
    <button className={`chip ${on ? "on" : ""}`} onClick={() => {
      if (!st.user) { router.push("/login"); return st.toast(st.t("Please log in first")); }
      st.set((s) => ({ follow: on ? s.follow.filter((x) => x.slug !== slug) : [...s.follow, { slug, name }] }));
    }}>{st.t(on ? "Following" : "Follow")}</button>
  );
}

export function CopyLink({ path, label }: { path: string; label: string }) {
  const st = useStore();
  return (
    <button className="chip" onClick={async () => {
      try { await navigator.clipboard.writeText(location.origin + path); st.toast(st.t("Link copied")); } catch {}
    }}>{st.t(label)}</button>
  );
}

export function AskButton({ itemName }: { itemName: string }) {
  const st = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const send = () => {
    if (msg.trim().length < 5) return setErr("Please write your question.");
    st.notify(`Your question about ${itemName} was sent. Support will reply here.`);
    setOpen(false); setMsg(""); setErr("");
    st.toast(st.t("Question sent"));
  };
  return (
    <>
      <button className="btn o" onClick={() => { if (!st.user) { router.push("/login"); return st.toast(st.t("Please log in first")); } setOpen(true); }}>{st.t("Ask about this item")}</button>
      {open && (
        <div className="over" style={{ justifyContent: "center", alignItems: "center" }} onClick={() => setOpen(false)}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: "min(420px,94%)", background: "var(--bg)", gap: 12 }} role="dialog" aria-modal="true">
            <div className="row sp" style={{ alignItems: "flex-start" }}>
              <h2 style={{ margin: 0 }}>{st.t("Ask about this item")}</h2>
              <button className="ibtn" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            </div>
            <div className="m">{itemName}. Our support team will answer you. Replies come as a notification and in Help &amp; Support.</div>
            <textarea className="in" placeholder="Your question (size, fabric, condition, anything)" value={msg} onChange={(e) => setMsg(e.target.value)} aria-label="Your question" />
            {err && <div className="err">{err}</div>}
            <button className="btn" onClick={send}>{st.t("Send question")}</button>
          </div>
        </div>
      )}
    </>
  );
}
