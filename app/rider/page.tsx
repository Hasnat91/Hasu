import type { Metadata } from "next";
import StepTwo from "@/components/StepTwo";
export const metadata: Metadata = { title: "Delivery partner", robots: { index: false } };
export default function Rider() {
  return <StepTwo title="Delivery partner login" parts={["Delivery partner login", "My tasks: pickups, deliveries and return pickups by area", "Mark done / failed, reschedule with a note"]} />;
}
