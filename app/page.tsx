import AttendeeHero from "@/components/landing/AttendeeHero";
import UpcomingEventsSection from "@/components/landing/UpcomingEventsSection";
import AttendeeRecordSection from "@/components/landing/AttendeeRecordSection";
import { getCachedUpcomingEvents } from "@/lib/events";

export default async function HomePage() {
  const events = await getCachedUpcomingEvents();

  return (
    <>
      <AttendeeHero />
      <UpcomingEventsSection events={events} />
      <AttendeeRecordSection />
    </>
  );
}