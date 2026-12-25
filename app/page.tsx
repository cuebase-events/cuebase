import { Suspense } from "react";
import AttendeeHero from "@/components/landing/AttendeeHero";
import UpcomingEventsSection from "@/components/landing/UpcomingEventsSection";
import AttendeeRecordSection from "@/components/landing/AttendeeRecordSection";
import { getCachedPublicGroups, getCachedUpcomingEvents } from "@/lib/events";

async function LandingDiscoverySections() {
  const [events, groups] = await Promise.all([
    getCachedUpcomingEvents(),
    getCachedPublicGroups(),
  ]);
  return (
    <>
      <UpcomingEventsSection events={events} />
      <AttendeeRecordSection groups={groups} />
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
