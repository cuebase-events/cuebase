import type { Metadata } from "next";
import LegalPolicyView from "@/components/LegalPolicyView";

export const metadata: Metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return <LegalPolicyView policyType="TERMS" />;
}
