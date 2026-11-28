import type { Metadata } from "next";
import StepTwo from "@/components/StepTwo";
export const metadata: Metadata = { title: "Admin dashboard", robots: { index: false } };
export default function Admin() {
  return <StepTwo title="Admin dashboard" parts={["Today overview", "Item approval and featured items", "Users, NID verification", "Orders, rentals and refunds", "Delivery men, courier and warehouse inspection", "Withdrawals and finance reports", "Support tickets", "Home page content, promo codes, business settings", "Admins and permissions, audit log"]} />;
}
