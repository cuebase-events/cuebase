import { Suspense } from "react";
import BillingClient from "./BillingClient";

export const instant = false;

export default function DashboardBillingPage() {
  return (
    <Suspense fallback={<div className="p-10" />}>
      <BillingClient />
    </Suspense>
  );
}
