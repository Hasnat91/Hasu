import { T } from "@/lib/store";

/** Placeholder for the back-office screens that need the real database (built in step 2). */
export default function StepTwo({ title, parts }: { title: string; parts: string[] }) {
  return (
    <>
      <h1><T>{title}</T></h1>
      <div className="card">
        <b>Coming in step 2 (database + login)</b>
        <span className="m">These screens change real orders, money and users, so they are built together with the database and secure staff login. The design and rules are already defined in the prototype:</span>
        <ul style={{ margin: 0, paddingLeft: 20 }}>{parts.map((p) => <li key={p} className="m">{p}</li>)}</ul>
      </div>
      <a className="btn o" href="/prototype.html" target="_blank" rel="noopener">Open the full HTML prototype</a>
    </>
  );
}
