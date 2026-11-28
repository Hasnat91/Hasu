"use client";
import { useStore } from "@/lib/store";
import { NeedLogin } from "@/components/Shell";

export default function Sales() {
  const st = useStore();
  const { t } = st;
  if (!st.ready) return <h1>{t("My sales")}</h1>;
  if (!st.user) return <NeedLogin title="My sales" />;
  return (
    <>
      <h1>{t("My sales")}</h1>
      <div className="grid4">
        <div className="card"><span className="lb">{t("Orders")}</span><b style={{ fontSize: 24 }}>0</b></div>
        <div className="card"><span className="lb">{t("In progress")}</span><b style={{ fontSize: 24 }}>0</b></div>
      </div>
      <div className="card m">{t("No sales yet. Your orders will show here.")}</div>
    </>
  );
}
