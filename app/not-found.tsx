import Link from "next/link";
export default function NotFound() {
  return (<><h1>Page not found</h1><div className="card m">This page does not exist.</div><Link className="btn" href="/">Go home</Link></>);
}
