import type { Metadata } from "next";
import HostHero from "@/components/host/HostHero";
import HostCapabilitiesSection from "@/components/host/HostCapabilitiesSection";
import VolunteerPermissionsSection from "@/components/host/VolunteerPermissionsSection";
import HostPricingSection from "@/components/host/HostPricingSection";

export const metadata: Metadata = {
  title: "Host an Event",
  description:
    "Create free or paid events on Cuebase. Manage venue capacity, multi-tier tickets, coupon codes, offline QR scanning, and volunteer permissions.",
};

export default function HostPage() {
  return (
    <>
      <HostHero />
      <HostCapabilitiesSection />
      <VolunteerPermissionsSection />
      <HostPricingSection />
    </>
  );
}