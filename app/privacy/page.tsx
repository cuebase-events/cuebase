import type { Metadata } from "next";
import LegalPolicyView from "@/components/LegalPolicyView";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return <LegalPolicyView policyType="PRIVACY" />;
}
