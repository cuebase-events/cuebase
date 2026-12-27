import { Suspense } from "react";
import AttendeeHero from "@/components/landing/AttendeeHero";
import UpcomingEventsSection from "@/components/landing/UpcomingEventsSection";
import AttendeeRecordSection from "@/components/landing/AttendeeRecordSection";
import {
  getCachedPublicGroups,
  getCachedPublicNetworks,
  getCachedUpcomingEvents,
} from "@/lib/events";

async function LandingDiscoverySections() {
  const [events, groups, networks] = await Promise.all([
    getCachedUpcomingEvents(),
    getCachedPublicGroups(),
    getCachedPublicNetworks(),
  ]);
  return (
    <>
      <UpcomingEventsSection events={events} />
      <AttendeeRecordSection groups={groups} networks={networks} />
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <AttendeeHero />
      <Suspense fallback={<div className="py-24" />}>
        <LandingDiscoverySections />
      </Suspense>
    </>
  );
}
