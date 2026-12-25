import type { Metadata } from "next";
import LegalPolicyView from "@/components/LegalPolicyView";

export const metadata: Metadata = {
  title: "Return and Refund Policy",
};

export default function RefundPolicyPage() {
  return <LegalPolicyView policyType="REFUND" />;
}
